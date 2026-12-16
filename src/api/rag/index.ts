// src/api/rag/index.ts
import type { AxiosProgressEvent } from "axios";

import instance from "@/utils/HttpRequest.ts";

/** 上传接口的单文件上限，和后端 RAG_UPLOAD_MAX_BYTES 保持一致 */
export const RAG_UPLOAD_MAX_BYTES = 20 * 1024 * 1024;

/**
 * 前端允许选择的后缀，和后端 SUPPORTED_EXTENSIONS 保持一致。
 * 这里只用来做「选择文件前」的即时拦截（省一次白跑的网络请求），
 * 真正的合法性仍由后端判定——前端校验永远不可信任。
 */
export const RAG_SUPPORTED_EXTENSIONS = [".md", ".markdown", ".txt", ".text", ".csv", ".log", ".pdf", ".docx"] as const;

export const RAG_ACCEPT = RAG_SUPPORTED_EXTENSIONS.join(",");

export type RagSourceType = "md" | "pdf" | "docx" | "txt" | "image" | "url";

export type RagDocStatus = "pending" | "chunking" | "embedding" | "ready" | "failed";

/** 列表行（后端直接返回 rag_document 实体） */
export interface RagDocumentRow {
  id: number;
  title: string;
  sourceType: RagSourceType;
  sourcePath: string | null;
  fileHash: string;
  status: RagDocStatus;
  chunkCount: number;
  createTime: string;
  updateTime: string;
}

export interface RagDocumentList {
  list: RagDocumentRow[];
  total: number;
  page: number;
  size: number;
}

/** 上传成功后的返回体 */
export interface RagUploadResult {
  documentId: number;
  skipped: boolean;
  chunkCount: number;
  tokensUsed: number;
  title: string;
  sourceType: RagSourceType;
  sourcePath: string | null;
  size: number;
  chars: number;
  pageCount: number | null;
}

export interface RagRemoveResult {
  documentId: number;
  /** true 才代表这次真的删掉了磁盘上的原文件 */
  fileRemoved: boolean;
}

export interface UploadDocumentOptions {
  /** 可选标题，不传则后端用文件名（去扩展名） */
  title?: string;
  /** 授权角色，"1,2" */
  roleIds?: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

/**
 * 上传文件导入。
 *
 * 为什么要单独放大 timeout：全局 axios 是 10s（给普通 CRUD 用的），
 * 但上传要「传字节 + 服务端解析 + 切片 + 向量化」全跑完才返回，
 * 20MB 的 PDF 实测能到几十秒。沿用 10s 会让大文件必然超时，
 * 而且超时后服务端其实已经处理完了，前端却报失败——最难排查的那种错。
 */
export const uploadDocument = (file: File, options: UploadDocumentOptions = {}) => {
  const form = new FormData();
  form.append("file", file, file.name);

  if (options.title?.trim()) form.append("title", options.title.trim());
  if (options.roleIds?.trim()) form.append("roleIds", options.roleIds.trim());

  return instance.post<RagUploadResult, FormData>("/rag/documents/upload", form, {
    timeout: 180000,
    signal: options.signal,
    // 不手动设 Content-Type：交给浏览器带 boundary，手写会丢分隔符导致后端解析失败
    onUploadProgress: (event: AxiosProgressEvent) => {
      if (!options.onProgress) return;
      // total 可能为 0（浏览器拿不到总大小），这时不报进度，交给上层的「处理中」态表达
      if (!event.total) return;
      options.onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    }
  });
};

export const getDocuments = (page = 1, size = 20) => {
  return instance.get<RagDocumentList>("/rag/documents", { page, size });
};

export const deleteDocument = (id: number) => {
  return instance.delete<RagRemoveResult>(`/rag/documents/${id}`);
};

export interface RagSearchHit {
  score: number;
  bm25Score: number;
  rerankScore: number | null;
  fusedScore: number;
  matchType: "vector" | "bm25" | "both";
  documentId: number;
  title: string;
  /** 源文件名；用正文导入的老文档为 null */
  fileName?: string | null;
  /** 章节路径，如「报销标准 / 住宿费」；无标题文档为空串 */
  headingPath?: string;
  chunkIndex: number;
  preview: string;
  content: string;
}

export interface RagSearchResult {
  query: string;
  count: number;
  hits: RagSearchHit[];
}

/** 调试用检索：上传完想确认「真的能查到」时用它 */
export const searchDocuments = (q: string, topK = 5) => {
  return instance.get<RagSearchResult>("/rag/search", { q, topK });
};
