/**
 * Visualization Component
 * Shows RAG pipeline visualization
 */

import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-visualization',
  template: `
    <mat-card class="viz-card">
      <mat-card-header>
        <mat-card-title>
          <mat-icon>insights</mat-icon>
          RAG Pipeline Visualization
        </mat-card-title>
      </mat-card-header>

      <mat-card-content>
        <mat-tab-group>
          <!-- Overview Tab -->
          <mat-tab label="Overview">
            <div class="tab-content">
              <div class="metrics-grid">
                <div class="metric">
                  <div class="metric-value">{{ data?.retrieved_chunks_count || 0 }}</div>
                  <div class="metric-label">Chunks Retrieved</div>
                </div>
                
                <div class="metric">
                  <div class="metric-value">{{ data?.retrieval_time_ms?.toFixed(0) || 0 }}ms</div>
                  <div class="metric-label">Retrieval Time</div>
                </div>
                
                <div class="metric">
                  <div class="metric-value">{{ data?.generation_time_ms?.toFixed(0) || 0 }}ms</div>
                  <div class="metric-label">Generation Time</div>
                </div>
              </div>

              <!-- Pipeline Flow -->
              <div class="pipeline-flow">
                <div class="flow-step">
                  <mat-icon>search</mat-icon>
                  <div class="step-label">Query</div>
                </div>
                <div class="flow-arrow">→</div>
                <div class="flow-step">
                  <mat-icon>memory</mat-icon>
                  <div class="step-label">Embed</div>
                </div>
                <div class="flow-arrow">→</div>
                <div class="flow-step">
                  <mat-icon>storage</mat-icon>
                  <div class="step-label">Retrieve</div>
                </div>
                <div class="flow-arrow">→</div>
                <div class="flow-step">
                  <mat-icon>auto_awesome</mat-icon>
                  <div class="step-label">Generate</div>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Chunks Tab with Full Code -->
          <mat-tab label="Retrieved Chunks">
            <div class="tab-content">
              <div *ngIf="sources && sources.length > 0">
                <mat-card *ngFor="let source of sources; let i = index" class="source-card">
                  <div class="source-header">
                    <span class="chunk-number">#{{ i + 1 }}</span>
                    <div class="source-file">
                      <mat-icon class="file-icon">description</mat-icon>
                      <span class="file-name">{{ getFileName(source.file_path) }}</span>
                    </div>
                    <div class="confidence-badge" [class.high]="source.confidence_score > 0.7">
                      {{ (source.confidence_score * 100).toFixed(0) }}%
                    </div>
                  </div>
                  <div class="source-meta">
                    <span class="meta-item">
                      <mat-icon>code</mat-icon>
                      {{ source.language }}
                    </span>
                    <span class="meta-item">
                      <mat-icon>format_line_spacing</mat-icon>
                      Lines {{ source.line_start }}-{{ source.line_end }}
                    </span>
                    <span class="meta-item">
                      <mat-icon>data_object</mat-icon>
                      {{ source.chunk_type }}
                    </span>
                  </div>
                  <div class="source-code">
                    <pre><code>{{ source.content }}</code></pre>
                  </div>
                </mat-card>
              </div>
              
              <div *ngIf="!sources || sources.length === 0" class="no-data">
                No source code available
              </div>
            </div>
          </mat-tab>

          <!-- Embedding Tab -->
          <mat-tab label="Embedding">
            <div class="tab-content">
              <p class="info-text">
                Query converted to {{ data?.query_embedding_preview?.length || 0 }}D vector
              </p>
              
              <div class="embedding-preview" *ngIf="data?.query_embedding_preview">
                <div class="embedding-value" *ngFor="let val of data.query_embedding_preview">
                  {{ val.toFixed(4) }}
                </div>
                <div class="embedding-value">...</div>
              </div>

              <p class="help-text">
                These numbers represent your question in high-dimensional space,
                allowing semantic similarity matching with code chunks.
              </p>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .viz-card {
      margin-top: 16px;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    mat-card-header {
      margin-bottom: 16px;
    }

    mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .tab-content {
      padding: 24px;
      min-height: 200px;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .metric {
      background: white;
      padding: 20px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .metric-value {
      font-size: 32px;
      font-weight: bold;
      color: #3f51b5;
    }

    .metric-label {
      font-size: 14px;
      color: #666;
      margin-top: 8px;
    }

    .pipeline-flow {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 24px;
      background: white;
      border-radius: 12px;
    }

    .flow-step {
      text-align: center;
    }

    .flow-step mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #3f51b5;
    }

    .step-label {
      margin-top: 8px;
      font-size: 14px;
      font-weight: 500;
    }

    .flow-arrow {
      font-size: 24px;
      color: #999;
    }

    .chunk-detail {
      background: white;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 12px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .chunk-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }

    .chunk-number {
      background: #3f51b5;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-weight: bold;
      font-size: 12px;
    }

    .chunk-file {
      flex: 1;
      font-weight: 500;
    }

    .chunk-score {
      background: #4caf50;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
    }

    .chunk-info {
      display: flex;
      gap: 24px;
      font-size: 13px;
      color: #666;
    }

    .embedding-preview {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 16px;
      background: white;
      border-radius: 8px;
      margin: 16px 0;
    }

    .embedding-value {
      background: #e3f2fd;
      padding: 8px 12px;
      border-radius: 6px;
      font-family: monospace;
      font-size: 13px;
      color: #1976d2;
    }

    .info-text {
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 16px;
    }

    .help-text {
      font-size: 14px;
      color: #666;
      font-style: italic;
      margin-top: 16px;
    }

    .source-card {
      background: white;
      border-radius: 12px;
      padding: 16px;
      border: 1px solid #E5E7EB;
      margin-bottom: 16px;
    }

    .source-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .chunk-number {
      background: #4F46E5;
      color: white;
      padding: 4px 10px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 12px;
    }

    .source-file {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
    }

    .file-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #6B7280;
    }

    .file-name {
      font-weight: 600;
      color: #111827;
      font-size: 14px;
    }

    .confidence-badge {
      background: #FEF3C7;
      color: #92400E;
      padding: 6px 14px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 700;
    }

    .confidence-badge.high {
      background: #D1FAE5;
      color: #065F46;
    }

    .source-meta {
      display: flex;
      gap: 20px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #6B7280;
    }

    .meta-item mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .source-code {
      max-height: 400px;
      overflow-y: auto;
      border-radius: 8px;
    }

    .source-code pre {
      margin: 0;
      font-size: 13px;
      padding: 16px;
    }

    .no-data {
      text-align: center;
      padding: 40px;
      color: #9CA3AF;
      font-size: 14px;
    }

    @media (max-width: 768px) {
      .pipeline-flow {
        flex-direction: column;
      }
      
      .flow-arrow {
        transform: rotate(90deg);
      }

      .source-meta {
        flex-direction: column;
        gap: 8px;
      }
    }
  `]
})
export class VisualizationComponent implements OnInit {
  @Input() data: any;
  @Input() sources: any[] = [];

  ngOnInit() {
    console.log('Visualization data:', this.data);
    console.log('Sources:', this.sources);
  }

  getFileName(path: string): string {
    return path?.split('/').pop() || path || 'unknown';
  }
}
