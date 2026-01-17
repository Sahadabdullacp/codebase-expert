/**
 * API Service
 * Handles all HTTP communication with the backend
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UploadResponse {
  success: boolean;
  message: string;
  project_id: string;
  files_processed: number;
  chunks_created: number;
  processing_time_seconds: number;
}

export interface QueryRequest {
  question: string;
  project_id: string;
  retrieval_strategy: string;
  max_results: number;
  include_visualization: boolean;
}

export interface CodeChunk {
  content: string;
  file_path: string;
  line_start: number;
  line_end: number;
  chunk_type: string;
  language: string;
  confidence_score: number;
  metadata: any;
}

export interface QueryResponse {
  answer: string;
  sources: CodeChunk[];
  confidence: number;
  retrieval_strategy_used: string;
  visualization: any;
  metadata: any;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  uploadCodebase(files: File[], projectId: string, chunkingStrategy: string): Observable<UploadResponse> {
    const formData = new FormData();
    
    files.forEach(file => {
      formData.append('files', file, file.name);
    });
    
    formData.append('project_id', projectId);
    formData.append('chunking_strategy', chunkingStrategy);

    return this.http.post<UploadResponse>(`${this.apiUrl}/upload`, formData);
  }

  queryCodebase(request: QueryRequest): Observable<QueryResponse> {
    return this.http.post<QueryResponse>(`${this.apiUrl}/query`, request);
  }

  getHealth(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`);
  }

  getProjectStats(projectId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/analytics/${projectId}`);
  }
}
