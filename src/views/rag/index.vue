<!--
 * @FileDescription: 知识库（RAG）文档管理 —— 上传、列表、删除、检索自测
-->
<template>
  <div class="rag-page">
    <header class="rag-header">
      <div>
        <h2>知识库</h2>
        <p class="subtitle">
          上传的文档会被切分并向量化，AI 对话时按你的角色权限检索。
          支持 {{ RAG_SUPPORTED_EXTENSIONS.join(" / ") }}，单文件不超过 20MB。
        </p>
      </div>

      <n-button :loading="loading" secondary @click="refresh">刷新</n-button>
    </header>

    <!-- 上传区：只有拿到 RAG:CREATE 才显示，隐藏的同时后端接口也会拦 -->
    <n-card v-if="canUpload" class="rag-card" title="上传文档">
      <n-upload
        v-model:file-list="uploadFileList"
        :accept="RAG_ACCEPT"
        :default-upload="false"
        :show-file-list="false"
        multiple
        @change="handleFileChange"
      >
        <n-upload-dragger>
          <div class="dragger">
            <n-icon size="40" :component="CloudUploadOutline" />
            <p class="dragger-title">把文件拖到这里，或点击选择</p>
            <p class="dragger-tip">一次可选多个，会按顺序逐个上传（串行，避免同时打满接口）</p>
          </div>
        </n-upload-dragger>
      </n-upload>

      <n-alert v-if="records.length" class="upload-tip" type="default" :bordered="false">
        上传成功只代表「已入库」，能不能查到还要看检索——下面的「检索自测」就是干这个的。
      </n-alert>
    </n-card>

    <n-alert v-else class="rag-card" type="info" title="当前账号没有上传权限">
      可以浏览和检索知识库；需要上传请联系管理员开通「RAG:CREATE」权限。
    </n-alert>

    <!-- 本次上传记录：toast 会消失，这里保留可回看的失败原因和重试入口 -->
    <n-card v-if="records.length" class="rag-card" title="本次上传">
      <div class="records">
        <div v-for="record in records" :key="record.key" class="record" :class="record.status">
          <div class="record-main">
            <div class="record-name">
              <n-icon :component="fileIcon(record.name)" size="18" />
              <span class="name" :title="record.name">{{ record.name }}</span>
              <span class="size">{{ formatSize(record.size) }}</span>
            </div>

            <n-progress
              v-if="record.status === 'uploading'"
              type="line"
              :percentage="record.percent"
              :height="6"
              :show-indicator="false"
              processing
            />

            <p v-if="record.detail" class="record-detail" :class="record.status">{{ record.detail }}</p>
          </div>

          <div class="record-side">
            <n-tag :type="recordTagType(record.status)" size="small" :bordered="false">
              {{ recordStatusText(record) }}
            </n-tag>
            <n-button v-if="record.status === 'failed'" text type="primary" size="small" @click="retry(record)">
              重试
            </n-button>
          </div>
        </div>
      </div>
    </n-card>

    <n-card class="rag-card" title="知识库文档">
      <template #header-extra>
        <span class="muted">共 {{ total }} 篇</span>
      </template>

      <n-spin :show="loading">
        <n-table v-if="documents.length" :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th>标题</th>
              <th style="width: 90px">类型</th>
              <th style="width: 90px">分块</th>
              <th style="width: 110px">状态</th>
              <th style="width: 180px">导入时间</th>
              <th style="width: 80px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in documents" :key="row.id">
              <td>
                <div class="doc-title">
                  <span class="name" :title="row.title">{{ row.title }}</span>
                  <n-tag v-if="row.sourcePath" size="small" type="info" :bordered="false">有原文件</n-tag>
                </div>
              </td>
              <td>
                <n-tag size="small" :bordered="false">{{ row.sourceType }}</n-tag>
              </td>
              <td>{{ row.chunkCount }}</td>
              <td>
                <n-tag size="small" :bordered="false" :type="statusMeta(row.status).type">
                  {{ statusMeta(row.status).text }}
                </n-tag>
              </td>
              <td class="muted">{{ formatTime(row.createTime) }}</td>
              <td>
                <n-popconfirm v-if="canUpload" @positive-click="removeDocument(row)">
                  <template #trigger>
                    <n-button text type="error" size="small" :loading="removingId === row.id">删除</n-button>
                  </template>
                  删除《{{ row.title }}》？分块、授权和磁盘上的原文件会一起清掉。
                </n-popconfirm>
                <span v-else class="muted">—</span>
              </td>
            </tr>
          </tbody>
        </n-table>

        <n-empty v-else description="还没有文档，上传一份试试" class="empty" />

        <n-pagination
          v-if="total > size"
          v-model:page="page"
          class="pagination"
          :page-size="size"
          :item-count="total"
          @update:page="refresh"
        />
      </n-spin>
    </n-card>

    <n-card class="rag-card">
      <n-collapse>
        <n-collapse-item title="检索自测：确认刚上传的内容真的能被查到" name="search">
          <n-flex class="search-bar">
            <n-input
              v-model:value="query"
              placeholder="例如：退票手续费谁承担"
              clearable
              :disabled="searching"
              @keyup.enter="runSearch"
            />
            <n-button type="primary" :loading="searching" @click="runSearch">检索</n-button>
          </n-flex>

          <p v-if="searched" class="muted search-summary">
            命中 {{ searchResult.length }} 条{{ searchResult.length ? "" : "（可能是没内容可查，或分数都低于阈值）" }}
          </p>

          <div v-if="searchResult.length" class="hits">
            <div v-for="hit in searchResult" :key="`${hit.documentId}-${hit.chunkIndex}`" class="hit">
              <div class="hit-head">
                <!-- 带出章节路径，调试时能直接看出命中在原文哪一节，而不是只有「第 N 块」 -->
                <span class="hit-title">
                  {{ hit.title }}{{ hit.headingPath ? ` · ${hit.headingPath}` : "" }} · 第 {{ hit.chunkIndex + 1 }} 段
                </span>
                <span class="hit-score">
                  向量 {{ hit.score }} · 重排 {{ hit.rerankScore ?? "-" }}
                </span>
              </div>
              <p class="hit-preview">{{ hit.preview }}</p>
            </div>
          </div>
        </n-collapse-item>
      </n-collapse>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { CloudUploadOutline, DocumentAttachOutline, DocumentTextOutline } from "@vicons/ionicons5";
import type { UploadFileInfo } from "naive-ui";

import {
  deleteDocument,
  getDocuments,
  RAG_ACCEPT,
  RAG_SUPPORTED_EXTENSIONS,
  RAG_UPLOAD_MAX_BYTES,
  searchDocuments,
  uploadDocument,
  type RagDocumentRow,
  type RagDocStatus,
  type RagSearchHit
} from "@/api/rag/index.ts";
import { useAuth } from "@/store/modules/useAuth.ts";
import { message } from "@/utils/Message.ts";

defineOptions({
  name: "RagManage"
});

const authStore = useAuth();

/**
 * 按钮级权限：菜单能进来（RAG:VIEW）不代表能写（RAG:CREATE）。
 * 超管单独放行——它虽然通常也持有全部权限码，但不依赖「登录接口一定把所有码返回」这个假设。
 */
const canUpload = computed(() => {
  return authStore.isSuperAdmin || authStore.permissions.includes("RAG:CREATE");
});

/* ---------------- 文档列表 ---------------- */

const documents = ref<RagDocumentRow[]>([]);
const total = ref(0);
const page = ref(1);
const size = ref(20);
const loading = ref(false);
const removingId = ref<number | null>(null);

/** 请求序号：慢请求晚回来时不能覆盖更新的数据 */
let loadSeq = 0;

const loadDocuments = async () => {
  const seq = ++loadSeq;
  loading.value = true;
  try {
    const res = await getDocuments(page.value, size.value);
    // 不是最新那次请求的结果，直接丢掉
    if (seq !== loadSeq) return;
    if (res.code === 200) {
      documents.value = res.data.list;
      total.value = res.data.total;
    }
  } finally {
    if (seq === loadSeq) loading.value = false;
  }
};

/** 失败自己吞掉：调用它的地方（上传流程、分页）不该因为刷新失败而中断 */
const refresh = async () => {
  await loadDocuments().catch(() => undefined);
};

const removeDocument = async (row: RagDocumentRow) => {
  removingId.value = row.id;
  try {
    const res = await deleteDocument(row.id);
    if (res.code !== 200) {
      message.warning(res.msg || "删除失败");
      return;
    }

    message.success(res.data.fileRemoved ? "删除成功，原文件已清理" : "删除成功");
    // 这一页被删空了就回退一页，避免停在空白页
    if (documents.value.length === 1 && page.value > 1) page.value -= 1;
    await refresh();
  } finally {
    removingId.value = null;
  }
};

/* ---------------- 上传 ---------------- */

type RecordStatus = "waiting" | "uploading" | "processing" | "success" | "failed";

interface UploadRecord {
  key: string;
  name: string;
  size: number;
  file: File;
  status: RecordStatus;
  percent: number;
  /** 结果摘要或失败原因，失败时长期留在页面上 */
  detail: string;
}

const records = ref<UploadRecord[]>([]);
const uploadFileList = ref<UploadFileInfo[]>([]);

/** 待上传队列：串行消费，避免多个大文件同时上传把接口和 embedding 配额打满 */
const queue: UploadRecord[] = [];
let pumping = false;

const validateFile = (file: File) => {
  const lower = file.name.toLowerCase();
  if (!RAG_SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
    return `不支持的文件类型，仅支持 ${RAG_SUPPORTED_EXTENSIONS.join(" / ")}`;
  }
  if (!file.size) return "空文件，没有内容可导入";
  // 前端先拦一次：20MB 传完才被后端拒，用户白等
  if (file.size > RAG_UPLOAD_MAX_BYTES) return `文件太大（${formatSize(file.size)}），单个文件上限 20MB`;

  return "";
};

/** 从各种失败形态里把「给人看的那句话」挖出来 */
const readErrorMessage = (error: unknown) => {
  const responseData = (error as { response?: { data?: { msg?: string } } })?.response?.data;
  // 后端 4xx 的 msg 是专门写给用户的（「文件太大：单个文件上限 20MB…」），优先用它
  if (responseData?.msg) return responseData.msg;
  if (error instanceof Error && error.message) return error.message;

  return "上传失败，请稍后重试";
};

const runRecord = async (record: UploadRecord) => {
  const invalid = validateFile(record.file);
  if (invalid) {
    record.status = "failed";
    record.detail = invalid;
    return;
  }

  record.status = "uploading";
  record.percent = 0;
  record.detail = "";

  try {
    const res = await uploadDocument(record.file, {
      onProgress: (percent) => {
        // 请求已经结束（成功或失败）的项不再接受进度回调，避免状态被旧回调改回去
        if (record.status !== "uploading") return;
        record.percent = percent;
        // 字节传完但接口还没回：服务端在解析、切片、向量化，这段没有真实百分比，
        // 不要假装 99% 停着——单独一个状态说明「在处理」
        if (percent >= 100) record.status = "processing";
      }
    });

    // HTTP 200 但业务码非 200：拦截器只 toast 不 reject，这里必须自己判
    if (res.code !== 200) {
      record.status = "failed";
      record.detail = res.msg || "导入失败";
      return;
    }

    const data = res.data;
    record.status = "success";
    record.percent = 100;
    record.detail = data.skipped
      ? `内容未变化，已跳过重新向量化（${data.chunkCount} 个分块，原文件已存）`
      : `${data.chunkCount} 个分块 · ${data.chars} 字${data.pageCount ? ` · ${data.pageCount} 页` : ""}`;
  } catch (error) {
    record.status = "failed";
    record.percent = 0;
    record.detail = readErrorMessage(error);
  } finally {
    await refresh();
  }
};

const pump = async () => {
  if (pumping) return;
  pumping = true;
  try {
    while (queue.length) {
      const record = queue.shift()!;
      await runRecord(record);
    }
  } finally {
    pumping = false;
  }
};

const handleFileChange = (options: { file: UploadFileInfo; fileList: UploadFileInfo[] }) => {
  const raw = options.file.file;
  if (raw) {
    const record = reactive<UploadRecord>({
      key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: raw.name,
      size: raw.size,
      file: raw,
      status: "waiting",
      percent: 0,
      detail: ""
    });

    records.value.unshift(record);
    queue.push(record);
    void pump();
  }

  // 上传状态全由 records 自己管，清掉 naive 内部的列表，避免两套状态打架
  uploadFileList.value = [];
};

const retry = (record: UploadRecord) => {
  // 还在排队/正在跑的不允许重复入队，否则同一个文件会被传两次
  if (queue.includes(record) || record.status === "uploading" || record.status === "processing") return;

  record.status = "waiting";
  record.percent = 0;
  record.detail = "";
  queue.push(record);
  void pump();
};

const recordStatusText = (record: UploadRecord) => {
  switch (record.status) {
    case "waiting":
      return "排队中";
    case "uploading":
      return `${record.percent}%`;
    case "processing":
      return "解析中";
    case "success":
      return "已入库";
    default:
      return "失败";
  }
};

const recordTagType = (status: RecordStatus): "default" | "success" | "error" | "warning" => {
  if (status === "success") return "success";
  if (status === "failed") return "error";
  if (status === "processing") return "warning";

  return "default";
};

/* ---------------- 检索自测 ---------------- */

const query = ref("");
const searching = ref(false);
const searched = ref(false);
const searchResult = ref<RagSearchHit[]>([]);

const runSearch = async () => {
  const q = query.value.trim();
  if (!q || searching.value) return;

  searching.value = true;
  try {
    const res = await searchDocuments(q, 5);
    if (res.code !== 200) {
      message.warning(res.msg || "检索失败");
      return;
    }

    searchResult.value = res.data.hits;
    searched.value = true;
  } finally {
    searching.value = false;
  }
};

/* ---------------- 展示辅助 ---------------- */

const STATUS_META: Record<RagDocStatus, { text: string; type: "default" | "info" | "warning" | "success" | "error" }> = {
  pending: { text: "待处理", type: "default" },
  chunking: { text: "切分中", type: "info" },
  embedding: { text: "向量化中", type: "warning" },
  ready: { text: "就绪", type: "success" },
  failed: { text: "失败", type: "error" }
};

const statusMeta = (status: RagDocStatus) => STATUS_META[status] ?? STATUS_META.pending;

const fileIcon = (name: string) => {
  return name.toLowerCase().endsWith(".pdf") ? DocumentAttachOutline : DocumentTextOutline;
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const formatTime = (value: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("zh-CN", { hour12: false });
};

void refresh();
</script>

<style scoped lang="scss">
.rag-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 20px;

  .rag-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;

    h2 {
      margin: 0 0 4px;
      font-size: 18px;
    }

    .subtitle {
      margin: 0;
      font-size: 12px;
      line-height: 1.6;
      color: var(--text-color-3);
    }
  }

  .rag-card {
    border-radius: 10px;
  }

  .dragger {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 10px 0;
    color: var(--text-color-3);

    .dragger-title {
      margin: 0;
      font-size: 14px;
      color: var(--text-color-2);
    }

    .dragger-tip {
      margin: 0;
      font-size: 12px;
    }
  }

  .upload-tip {
    margin-top: 12px;
  }

  .records {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .record {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border-radius: 8px;
    background-color: var(--action-color);

    &.failed {
      background-color: color-mix(in oklch, var(--error-color) 8%, transparent);
    }

    &.success {
      background-color: color-mix(in oklch, var(--success-color) 8%, transparent);
    }

    .record-main {
      flex: 1;
      min-width: 0;
    }

    .record-name {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      font-size: 13px;

      .name {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .size {
        flex-shrink: 0;
        font-size: 12px;
        color: var(--text-color-3);
      }
    }

    .record-detail {
      margin: 6px 0 0;
      font-size: 12px;
      color: var(--text-color-3);

      &.failed {
        color: var(--error-color);
      }
    }

    .record-side {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      gap: 10px;
    }
  }

  .doc-title {
    display: flex;
    align-items: center;
    gap: 8px;

    .name {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }

  .empty {
    padding: 32px 0;
  }

  .pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }

  .muted {
    font-size: 12px;
    color: var(--text-color-3);
  }

  .search-bar {
    display: flex;
    gap: 8px;

    .n-input {
      flex: 1;
    }
  }

  .search-summary {
    margin: 10px 0 0;
  }

  .hits {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 10px;
  }

  .hit {
    padding: 10px 12px;
    border-radius: 8px;
    background-color: var(--action-color);

    .hit-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
    }

    .hit-title {
      color: var(--text-color-2);
    }

    .hit-score {
      color: var(--text-color-3);
    }

    .hit-preview {
      margin: 6px 0 0;
      font-size: 12px;
      line-height: 1.6;
      color: var(--text-color-3);
    }
  }
}
</style>
