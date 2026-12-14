'use client';

import { useEffect } from 'react';
import { useImageJobStatusQuery } from '@/api';
import { Button } from '@repo/ui/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/ui/select';
import { Slider } from '@repo/ui/components/ui/slider';
import { Download, ImageIcon, Upload, X, Zap } from 'lucide-react';
import { useImageResolution, type UploadedImage } from './hooks/useImageResolution';

function ImageItemRow({
  imageItem,
  onRemove,
  onDownload,
  onStatusUpdate,
}: {
  imageItem: UploadedImage;
  onRemove: () => void;
  onDownload: () => void;
  onStatusUpdate: (file: File, status: UploadedImage['status'], downloadUrl?: string) => void;
}) {
  const { data: jobStatus } = useImageJobStatusQuery({
    jobId: imageItem.jobId || '',
    enabled: !!imageItem.jobId && imageItem.status !== 'completed' && imageItem.status !== 'failed',
  });

  useEffect(() => {
    if (!jobStatus) return;

    if (jobStatus.status === 'completed' && jobStatus.processedFileKey && !imageItem.downloadUrl) {
      onStatusUpdate(imageItem.file, 'completed', jobStatus.processedFileKey);
    } else if (jobStatus.status === 'failed' && imageItem.status !== 'failed') {
      onStatusUpdate(imageItem.file, 'failed');
    } else if (jobStatus.status === 'processing' && imageItem.status !== 'processing') {
      onStatusUpdate(imageItem.file, 'processing');
    }
  }, [jobStatus, imageItem, onStatusUpdate]);

  const currentStatus = jobStatus?.status || imageItem.status || 'uploading';
  const processedFileKey = jobStatus?.processedFileKey || imageItem.downloadUrl;

  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-card hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <ImageIcon className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">{imageItem.file.name}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {(imageItem.file.size / 1024 / 1024).toFixed(2)} MB
          </p>
          {currentStatus === 'processing' && (
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs text-muted-foreground">Processing...</span>
            </div>
          )}
          {currentStatus === 'queued' && (
            <span className="text-xs text-muted-foreground">Queued for processing</span>
          )}
          {currentStatus === 'completed' && processedFileKey && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Ready to download
            </span>
          )}
          {currentStatus === 'failed' && (
            <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              Processing failed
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

export function ImageResolutionView() {
  const { state, actions } = useImageResolution();
  const {
    selectedImage,
    resolution,
    outputFormat,
    operationMode,
    compressionQuality,
    fileInputRef,
    isProcessing,
  } = state;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-space-grotesk font-bold tracking-tight mb-1.5">
          Image Resolution & Quality
        </h1>
        <p className="text-sm text-muted-foreground">
          Resize, compress, and convert image formats with pixel precision.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-space-grotesk font-semibold">
                Upload Image
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 border-border/70 hover:border-primary/50 hover:bg-primary/[0.02] cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center text-primary transition-transform duration-200 group-hover:scale-105">
                  <Upload className="w-7 h-7" />
                </div>
                <h3 className="text-base font-semibold mb-1">Drop your image here</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Or click to browse from your device
                </p>
                <Button variant="outline" size="sm" type="button">
                  Choose Image
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={actions.handleImageSelect}
                  className="hidden"
                  accept="image/*"
                />
                <div className="mt-5 text-xs text-muted-foreground leading-relaxed">
                  Supports: JPG, PNG, WEBP, AVIF • Max file size: 10MB
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          {selectedImage && (
            <Card className="rounded-2xl border-border/70 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-space-grotesk font-semibold">
                  Selected Image
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ImageItemRow
                  imageItem={selectedImage}
                  onRemove={actions.handleRemove}
                  onDownload={actions.handleDownload}
                  onStatusUpdate={actions.handleStatusUpdate}
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* Settings Sidebar */}
        <div className="space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-space-grotesk font-semibold">
                Image Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Operation Mode
                </label>
                <Select
                  value={operationMode}
                  onValueChange={value => actions.setOperationMode(value as typeof operationMode)}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="convert">Convert Format</SelectItem>
                    <SelectItem value="resize">Resize Dimensions</SelectItem>
                    <SelectItem value="compress">Compress File Size</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {operationMode === 'convert' && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                    Convert to Format
                  </label>
                  <Select
                    value={outputFormat}
                    onValueChange={value => actions.setOutputFormat(value as typeof outputFormat)}
                  >
                    <SelectTrigger className="h-10 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="png">PNG</SelectItem>
                      <SelectItem value="jpg">JPEG</SelectItem>
                      <SelectItem value="webp">WebP</SelectItem>
                      <SelectItem value="avif">AVIF</SelectItem>
                      <SelectItem value="gif">GIF</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {operationMode === 'resize' && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-2.5 block">
                    Target Scale:{' '}
                    <span className="text-foreground font-semibold">{resolution[0]}%</span>
                  </label>
                  <Slider
                    value={resolution}
                    onValueChange={actions.setResolution}
                    max={200}
                    min={25}
                    step={25}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground mt-2">
                    <span>25%</span>
                    <span>100%</span>
                    <span>200%</span>
                  </div>
                </div>
              )}

              {operationMode === 'compress' && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-2.5 block">
                    Quality Level:{' '}
                    <span className="text-foreground font-semibold">{compressionQuality[0]}%</span>
                  </label>
                  <Slider
                    value={compressionQuality}
                    onValueChange={actions.setCompressionQuality}
                    max={100}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground mt-2">
                    <span>1%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
              )}

              {selectedImage && selectedImage.width && selectedImage.height && (
                <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Original Dimensions</span>
                    <span className="font-semibold">
                      {selectedImage.width} × {selectedImage.height} px
                    </span>
                  </div>
                  {operationMode === 'resize' && (
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">New Dimensions</span>
                      <span className="font-semibold text-primary">
                        {Math.round(selectedImage.width * ((resolution[0] ?? 100) / 100))} ×{' '}
                        {Math.round(selectedImage.height * ((resolution[0] ?? 100) / 100))} px
                      </span>
                    </div>
                  )}
                  {operationMode === 'convert' && (
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Target Format</span>
                      <span className="font-semibold uppercase text-primary">{outputFormat}</span>
                    </div>
                  )}
                  {operationMode === 'compress' && (
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Quality</span>
                      <span className="font-semibold text-primary">{compressionQuality[0]}%</span>
                    </div>
                  )}
                </div>
              )}

              <Button
                className="w-full h-11"
                onClick={actions.handleProcess}
                disabled={!selectedImage || isProcessing}
              >
                <Zap className="w-4 h-4 mr-2" />
                {isProcessing ? 'Processing Image...' : 'Process Image'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
