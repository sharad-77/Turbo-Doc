'use client';

import { useEffect } from 'react';
import { useJobStatusQuery } from '@/api';
import { Button } from '@repo/ui/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/ui/card';
import { Input } from '@repo/ui/components/ui/input';
import { Label } from '@repo/ui/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/ui/select';
import {
  Clock,
  Download,
  FileText,
  Loader2,
  Merge,
  Scissors,
  Settings,
  Upload,
  X,
} from 'lucide-react';
import { useConvert, type UploadedFile } from './hooks/useConvert';

function ConvertFileRow({
  fileItem,
  onRemove,
  onDownload,
  onStatusUpdate,
}: {
  fileItem: UploadedFile;
  onRemove: () => void;
  onDownload: () => void;
  onStatusUpdate: (file: File, status: UploadedFile['status'], downloadUrl?: string) => void;
}) {
  const { data: jobStatus } = useJobStatusQuery({
    jobId: fileItem.jobId || '',
    enabled: !!fileItem.jobId && fileItem.status !== 'completed' && fileItem.status !== 'failed',
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const currentStatus = jobStatus?.status || fileItem.status || 'uploading';
  const processedFileKey = jobStatus?.processedFileKey || fileItem.downloadUrl;

  useEffect(() => {
    if (!jobStatus) return;

    if (jobStatus.status === 'completed' && jobStatus.processedFileKey && !fileItem.downloadUrl) {
      onStatusUpdate(fileItem.file, 'completed', jobStatus.processedFileKey);
    } else if (jobStatus.status === 'failed' && fileItem.status !== 'failed') {
      onStatusUpdate(fileItem.file, 'failed');
    } else if (jobStatus.status === 'processing' && fileItem.status !== 'processing') {
      onStatusUpdate(fileItem.file, 'processing');
    }
  }, [jobStatus, fileItem, onStatusUpdate]);

  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-card hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <FileText className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">{fileItem.file.name}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatFileSize(fileItem.file.size)}
          </p>
          {currentStatus === 'processing' && (
            <div className="flex items-center gap-1.5 mt-1">
              <Clock className="w-3 h-3 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground">Processing...</span>
            </div>
          )}
          {currentStatus === 'queued' && (
            <span className="text-xs text-muted-foreground">Queued for conversion</span>
          )}
          {currentStatus === 'completed' && processedFileKey && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Ready to download
            </span>
          )}
          {currentStatus === 'failed' && (
            <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              Conversion failed
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {currentStatus === 'completed' && processedFileKey && (
          <Button variant="ghost" size="icon" onClick={onDownload} title="Download">
            <Download className="w-4 h-4 text-primary" />
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={onRemove} title="Remove">
          <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
        </Button>
      </div>
    </div>
  );
}

export function ConvertView() {
  const { state, actions } = useConvert();
  const {
    files,
    sortedFiles,
    dragActive,
    outputFormat,
    operationMode,
    isProcessing,
    splitRange,
    fileInputRef,
  } = state;

  const conversionTools = [
    {
      id: 'convert' as const,
      name: 'Format Conversion',
      icon: FileText,
      description: 'Convert to PDF, DOCX, TXT',
    },
    {
      id: 'merge' as const,
      name: 'Merge PDFs',
      icon: Merge,
      description: 'Combine multiple PDFs',
    },
    {
      id: 'split' as const,
      name: 'Split PDF',
      icon: Scissors,
      description: 'Extract page range',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-space-grotesk font-bold tracking-tight mb-1.5">
          Document Conversion
        </h1>
        <p className="text-sm text-muted-foreground">
          Convert, merge, and transform your documents with edge processing speed.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Main Upload Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upload Zone */}
          <Card className="rounded-2xl border-border/70 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-space-grotesk font-semibold">
                Upload Files
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 cursor-pointer ${
                  dragActive
                    ? 'border-primary bg-primary/5 scale-[1.01]'
                    : 'border-border/70 hover:border-primary/50 hover:bg-primary/[0.02]'
                }`}
                onDragEnter={actions.handleDrag}
                onDragLeave={actions.handleDrag}
                onDragOver={actions.handleDrag}
                onDrop={actions.handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center text-primary transition-transform duration-200 group-hover:scale-105">
                  <Upload className="w-7 h-7" />
                </div>
                <h3 className="text-base font-semibold mb-1">Drop your files here</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Or click to browse from your device
                </p>
                <Button variant="outline" size="sm" type="button">
                  Choose Files
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={actions.handleFileSelect}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                />
                <div className="mt-5 text-xs text-muted-foreground leading-relaxed">
                  Supports: PDF, Word, PowerPoint, Excel • Max 10MB per file
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Start Processing Button */}
          {files.length > 0 && (
            <Card className="rounded-2xl border-border/70 shadow-xs">
              <CardContent className="pt-6">
                <Button
                  onClick={actions.handleStartProcessing}
                  disabled={isProcessing || files.length === 0}
                  size="default"
                  className="w-full h-11"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Start{' '}
                      {operationMode === 'convert'
                        ? 'Conversion'
                        : operationMode === 'merge'
                          ? 'Merge'
                          : 'Split'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* File List */}
          {files.length > 0 && (
            <Card className="rounded-2xl border-border/70 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-space-grotesk font-semibold flex items-center justify-between">
                  <span>Files ({files.length})</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => actions.setFiles([])}
                    className="h-8 text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2.5">
                  {sortedFiles.map((fileItem, index) => (
                    <ConvertFileRow
                      key={index}
                      fileItem={fileItem}
                      onRemove={() => actions.removeFile(index)}
                      onDownload={() => actions.handleDownload(fileItem)}
                      onStatusUpdate={actions.handleStatusUpdate}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Conversion Settings */}
          <Card className="rounded-2xl border-border/70 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-space-grotesk font-semibold flex items-center gap-2">
                <Settings className="w-4 h-4 text-primary" />
                Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Convert to format
                </label>
                <Select
                  value={outputFormat}
                  onValueChange={value => actions.setOutputFormat(value as typeof outputFormat)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="docx">Word Document (.docx)</SelectItem>
                    <SelectItem value="txt">Plain Text (.txt)</SelectItem>
                    <SelectItem value="doc">Word Legacy (.doc)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Split Page Range (only in split mode) */}
              {operationMode === 'split' && (
                <div className="space-y-3 p-3.5 bg-muted/40 rounded-xl border border-border/60">
                  <div>
                    <Label
                      htmlFor="startPage"
                      className="text-xs font-medium text-muted-foreground mb-1 block"
                    >
                      Start Page
                    </Label>
                    <Input
                      id="startPage"
                      type="number"
                      min={1}
                      placeholder="1"
                      value={splitRange.startPage}
                      onChange={e =>
                        actions.setSplitRange({ ...splitRange, startPage: e.target.value })
                      }
                      className="h-9 rounded-lg"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="endPage"
                      className="text-xs font-medium text-muted-foreground mb-1 block"
                    >
                      End Page
                    </Label>
                    <Input
                      id="endPage"
                      type="number"
                      min={1}
                      placeholder="1"
                      value={splitRange.endPage}
                      onChange={e =>
                        actions.setSplitRange({ ...splitRange, endPage: e.target.value })
                      }
                      className="h-9 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Tools */}
          <Card className="rounded-2xl border-border/70 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-space-grotesk font-semibold">
                Operation Mode
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-2.5">
                {conversionTools.map(tool => (
                  <Button
                    key={tool.id}
                    variant={operationMode === tool.id ? 'default' : 'outline'}
                    className="h-auto p-3 flex items-center justify-start gap-3 rounded-xl text-left"
                    onClick={() => {
                      actions.setOperationMode(tool.id);
                      actions.setFiles([]);
                    }}
                  >
                    <tool.icon className="w-4 h-4 shrink-0 text-primary" />
                    <div>
                      <div className="font-semibold text-xs">{tool.name}</div>
                      <div className="text-[11px] text-muted-foreground font-normal">
                        {tool.description}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
