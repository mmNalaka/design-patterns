// Common interfaces for our media management system
interface MediaMetadata {
  filename: string;
  fileSize: number;
  duration?: number; // for audio/video
  dimensions?: { width: number; height: number }; // for images/video
  format: string;
  createdAt: Date;
  quality: "low" | "medium" | "high" | "ultra";
}

interface ProcessingResult {
  success: boolean;
  outputPath: string;
  processingTime: number;
  metadata: MediaMetadata;
  errorMessage?: string;
}

// Target interface - what our application expects
interface MediaProcessor {
  processMedia(
    inputPath: string,
    outputPath: string,
    quality: "low" | "medium" | "high" | "ultra"
  ): Promise<ProcessingResult>;
  extractMetadata(filePath: string): Promise<MediaMetadata>;
  getSupportedFormats(): string[];
  getProcessorName(): string;
}

// ===== THIRD-PARTY LIBRARIES (Adaptees) =====
// These represent external libraries with different interfaces

// Legacy Image Processing Library
class VintageImageProcessor {
  private processorVersion = "2.1.4";

  // Old-style synchronous API with different parameter structure
  public enhanceImage(config: {
    sourcePath: string;
    destinationPath: string;
    compressionLevel: number; // 0-10 scale
    jpegQuality: number; // 0-100 scale
  }): {
    status: "ok" | "failed";
    timeTaken: number;
    errorCode?: string;
    processedFile: string;
  } {
    const startTime = Date.now();

    try {
      // Simulate processing time based on quality
      const processingDelay = config.compressionLevel * 100;

      console.log(`VintageImageProcessor: Processing ${config.sourcePath}...`);

      // Simulate processing
      const timeTaken = Date.now() - startTime + processingDelay;

      return {
        status: "ok",
        timeTaken,
        processedFile: config.destinationPath,
      };
    } catch (error) {
      return {
        status: "failed",
        timeTaken: Date.now() - startTime,
        errorCode: "PROCESSING_ERROR",
        processedFile: "",
      };
    }
  }

  public getImageInfo(path: string): {
    width: number;
    height: number;
    size: number;
    type: string;
    created: string;
  } {
    // Simulate metadata extraction
    return {
      width: 1920,
      height: 1080,
      size: 2048576, // 2MB
      type: "JPEG",
      created: "2024-01-15T10:30:00Z",
    };
  }

  public getSupportedTypes(): string[] {
    return ["JPEG", "PNG", "BMP", "TIFF"];
  }
}

// Modern Video Processing Library
class NextGenVideoEngine {
  private engineVersion = "5.2.1";

  // Promise-based API with different naming conventions
  async transcodeVideo(parameters: {
    input: string;
    output: string;
    preset: "mobile" | "web" | "hd" | "4k";
    codec: string;
  }): Promise<{
    succeeded: boolean;
    duration_ms: number;
    output_file: string;
    error_details?: string;
  }> {
    const startTime = Date.now();

    try {
      console.log(`NextGenVideoEngine: Transcoding ${parameters.input}...`);

      // Simulate processing based on preset
      const processingTime =
        parameters.preset === "4k"
          ? 5000
          : parameters.preset === "hd"
          ? 2000
          : 1000;

      await new Promise((resolve) => setTimeout(resolve, 100)); // Simulate async work

      return {
        succeeded: true,
        duration_ms: Date.now() - startTime + processingTime,
        output_file: parameters.output,
      };
    } catch (error) {
      return {
        succeeded: false,
        duration_ms: Date.now() - startTime,
        output_file: "",
        error_details: "Transcoding failed",
      };
    }
  }

  async extractVideoDetails(videoPath: string): Promise<{
    file_size_bytes: number;
    video_length_seconds: number;
    resolution: { w: number; h: number };
    container_format: string;
    creation_timestamp: number;
  }> {
    // Simulate metadata extraction
    await new Promise((resolve) => setTimeout(resolve, 50));

    return {
      file_size_bytes: 104857600, // 100MB
      video_length_seconds: 120, // 2 minutes
      resolution: { w: 1920, h: 1080 },
      container_format: "MP4",
      creation_timestamp: Date.now() - 86400000, // 1 day ago
    };
  }

  getCompatibleFormats(): string[] {
    return ["MP4", "AVI", "MOV", "MKV", "WebM"];
  }
}

// Audio Processing Library with Callback-based API
class SoundWaveProcessor {
  private version = "3.7.2";

  // Callback-based API
  processAudioFile(
    inputFile: string,
    outputFile: string,
    settings: {
      bitrate: "128k" | "192k" | "256k" | "320k";
      format: "mp3" | "wav" | "flac";
      normalize: boolean;
    },
    onComplete: (result: {
      success: boolean;
      processingTimeMs: number;
      message: string;
    }) => void
  ): void {
    const startTime = Date.now();

    console.log(`SoundWaveProcessor: Processing ${inputFile}...`);

    // Simulate async processing with callback
    setTimeout(() => {
      const processingTime = settings.bitrate === "320k" ? 3000 : 1500;

      onComplete({
        success: true,
        processingTimeMs: Date.now() - startTime + processingTime,
        message: `Audio processed successfully to ${outputFile}`,
      });
    }, 100);
  }

  getAudioMetadata(
    filePath: string,
    callback: (data: {
      durationSeconds: number;
      fileSizeBytes: number;
      audioFormat: string;
      dateCreated: Date;
    }) => void
  ): void {
    setTimeout(() => {
      callback({
        durationSeconds: 180, // 3 minutes
        fileSizeBytes: 5242880, // 5MB
        audioFormat: "MP3",
        dateCreated: new Date(Date.now() - 172800000), // 2 days ago
      });
    }, 50);
  }

  listSupportedFormats(): string[] {
    return ["MP3", "WAV", "FLAC", "OGG", "AAC"];
  }
}

// ===== ADAPTER IMPLEMENTATIONS =====

// Adapter for the Legacy Image Processor
class ImageProcessorAdapter implements MediaProcessor {
  private imageProcessor: VintageImageProcessor;

  constructor() {
    this.imageProcessor = new VintageImageProcessor();
  }

  async processMedia(
    inputPath: string,
    outputPath: string,
    quality: "low" | "medium" | "high" | "ultra"
  ): Promise<ProcessingResult> {
    try {
      // Convert our quality levels to the legacy system's parameters
      const qualityMapping = {
        low: { compressionLevel: 8, jpegQuality: 60 },
        medium: { compressionLevel: 5, jpegQuality: 75 },
        high: { compressionLevel: 3, jpegQuality: 85 },
        ultra: { compressionLevel: 1, jpegQuality: 95 },
      };

      const settings = qualityMapping[quality];

      const result = this.imageProcessor.enhanceImage({
        sourcePath: inputPath,
        destinationPath: outputPath,
        compressionLevel: settings.compressionLevel,
        jpegQuality: settings.jpegQuality,
      });

      // Convert the result to our expected format
      const metadata = await this.extractMetadata(inputPath);

      return {
        success: result.status === "ok",
        outputPath: result.processedFile,
        processingTime: result.timeTaken,
        metadata,
        errorMessage: result.errorCode
          ? `Legacy processor error: ${result.errorCode}`
          : undefined,
      };
    } catch (error) {
      const metadata = await this.extractMetadata(inputPath);
      return {
        success: false,
        outputPath: "",
        processingTime: 0,
        metadata,
        errorMessage: `Image processing failed: ${error}`,
      };
    }
  }

  async extractMetadata(filePath: string): Promise<MediaMetadata> {
    const info = this.imageProcessor.getImageInfo(filePath);

    return {
      filename: filePath.split("/").pop() || "unknown",
      fileSize: info.size,
      dimensions: { width: info.width, height: info.height },
      format: info.type,
      createdAt: new Date(info.created),
      quality: "medium", // Default since legacy system doesn't track this
      album: "unknown",
      artist: "unknown",
      artwork: [],
      title: "unknown",
    };
  }

  getSupportedFormats(): string[] {
    return this.imageProcessor.getSupportedTypes();
  }

  getProcessorName(): string {
    return "Legacy Image Processor (Adapted)";
  }
}

// Adapter for the Modern Video Engine
class VideoProcessorAdapter implements MediaProcessor {
  private videoEngine: NextGenVideoEngine;

  constructor() {
    this.videoEngine = new NextGenVideoEngine();
  }

  async processMedia(
    inputPath: string,
    outputPath: string,
    quality: "low" | "medium" | "high" | "ultra"
  ): Promise<ProcessingResult> {
    try {
      // Map our quality levels to video presets
      const presetMapping = {
        low: "mobile" as const,
        medium: "web" as const,
        high: "hd" as const,
        ultra: "4k" as const,
      };

      const result = await this.videoEngine.transcodeVideo({
        input: inputPath,
        output: outputPath,
        preset: presetMapping[quality],
        codec: "h264",
      });

      const metadata = await this.extractMetadata(inputPath);

      return {
        success: result.succeeded,
        outputPath: result.output_file,
        processingTime: result.duration_ms,
        metadata,
        errorMessage: result.error_details,
      };
    } catch (error) {
      const metadata = await this.extractMetadata(inputPath);
      return {
        success: false,
        outputPath: "",
        processingTime: 0,
        metadata,
        errorMessage: `Video processing failed: ${error}`,
      };
    }
  }

  async extractMetadata(filePath: string): Promise<MediaMetadata> {
    const details = await this.videoEngine.extractVideoDetails(filePath);

    return {
      filename: filePath.split("/").pop() || "unknown",
      fileSize: details.file_size_bytes,
      duration: details.video_length_seconds,
      dimensions: { width: details.resolution.w, height: details.resolution.h },
      format: details.container_format,
      createdAt: new Date(details.creation_timestamp),
      quality: "medium", // Default
      album: "unknown",
      artist: "unknown",
      artwork: [],
      title: "unknown",
    };
  }

  getSupportedFormats(): string[] {
    return this.videoEngine.getCompatibleFormats();
  }

  getProcessorName(): string {
    return "NextGen Video Engine (Adapted)";
  }
}

// Adapter for the Callback-based Audio Processor
class AudioProcessorAdapter implements MediaProcessor {
  private audioProcessor: SoundWaveProcessor;

  constructor() {
    this.audioProcessor = new SoundWaveProcessor();
  }

  async processMedia(
    inputPath: string,
    outputPath: string,
    quality: "low" | "medium" | "high" | "ultra"
  ): Promise<ProcessingResult> {
    try {
      // Convert quality to audio settings
      const qualityMapping = {
        low: { bitrate: "128k" as const, format: "mp3" as const },
        medium: { bitrate: "192k" as const, format: "mp3" as const },
        high: { bitrate: "256k" as const, format: "mp3" as const },
        ultra: { bitrate: "320k" as const, format: "flac" as const },
      };

      const settings = qualityMapping[quality];

      // Convert callback-based API to Promise
      const result = await new Promise<{
        success: boolean;
        processingTimeMs: number;
        message: string;
      }>((resolve) => {
        this.audioProcessor.processAudioFile(
          inputPath,
          outputPath,
          { ...settings, normalize: true },
          resolve
        );
      });

      const metadata = await this.extractMetadata(inputPath);

      return {
        success: result.success,
        outputPath: outputPath,
        processingTime: result.processingTimeMs,
        metadata,
        errorMessage: result.success ? undefined : result.message,
      };
    } catch (error) {
      const metadata = await this.extractMetadata(inputPath);
      return {
        success: false,
        outputPath: "",
        processingTime: 0,
        metadata,
        errorMessage: `Audio processing failed: ${error}`,
      };
    }
  }

  async extractMetadata(filePath: string): Promise<MediaMetadata> {
    // Convert callback-based metadata extraction to Promise
    const audioData = await new Promise<{
      durationSeconds: number;
      fileSizeBytes: number;
      audioFormat: string;
      dateCreated: Date;
    }>((resolve) => {
      this.audioProcessor.getAudioMetadata(filePath, resolve);
    });

    return {
      filename: filePath.split("/").pop() || "unknown",
      fileSize: audioData.fileSizeBytes,
      duration: audioData.durationSeconds,
      format: audioData.audioFormat,
      createdAt: audioData.dateCreated,
      quality: "medium", // Default
      album: "unknown",
      artist: "unknown",
      artwork: [],
      title: "unknown",
    };
  }

  getSupportedFormats(): string[] {
    return this.audioProcessor.listSupportedFormats();
  }

  getProcessorName(): string {
    return "SoundWave Audio Processor (Adapted)";
  }
}

// ===== CLIENT CODE (Context) =====

class MediaContentManager {
  private processors: Map<string, MediaProcessor> = new Map();

  constructor() {
    this.initializeProcessors();
  }

  private initializeProcessors(): void {
    // Register all adapted processors
    const imageAdapter = new ImageProcessorAdapter();
    const videoAdapter = new VideoProcessorAdapter();
    const audioAdapter = new AudioProcessorAdapter();

    // Map file extensions to processors
    imageAdapter.getSupportedFormats().forEach((format) => {
      this.processors.set(format.toLowerCase(), imageAdapter);
    });

    videoAdapter.getSupportedFormats().forEach((format) => {
      this.processors.set(format.toLowerCase(), videoAdapter);
    });

    audioAdapter.getSupportedFormats().forEach((format) => {
      this.processors.set(format.toLowerCase(), audioAdapter);
    });
  }

  public async processFile(
    inputPath: string,
    outputPath: string,
    quality: "low" | "medium" | "high" | "ultra" = "medium"
  ): Promise<ProcessingResult> {
    const fileExtension = this.getFileExtension(inputPath);
    const processor = this.processors.get(fileExtension);

    if (!processor) {
      throw new Error(`No processor available for file type: ${fileExtension}`);
    }

    console.log(`Using ${processor.getProcessorName()} for ${inputPath}`);
    return await processor.processMedia(inputPath, outputPath, quality);
  }

  public async getFileMetadata(filePath: string): Promise<MediaMetadata> {
    const fileExtension = this.getFileExtension(filePath);
    const processor = this.processors.get(fileExtension);

    if (!processor) {
      throw new Error(`No processor available for file type: ${fileExtension}`);
    }

    return await processor.extractMetadata(filePath);
  }

  public getSupportedFormats(): string[] {
    return Array.from(this.processors.keys());
  }

  public getProcessorInfo(fileExtension: string): string {
    const processor = this.processors.get(fileExtension.toLowerCase());
    return processor ? processor.getProcessorName() : "Unknown processor";
  }

  private getFileExtension(filePath: string): string {
    const extension = filePath.split(".").pop()?.toLowerCase();
    return extension || "";
  }

  // Batch processing method
  public async processBatch(
    files: Array<{
      input: string;
      output: string;
      quality?: "low" | "medium" | "high" | "ultra";
    }>
  ): Promise<ProcessingResult[]> {
    const results: ProcessingResult[] = [];

    for (const file of files) {
      try {
        const result = await this.processFile(
          file.input,
          file.output,
          file.quality
        );
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          outputPath: "",
          processingTime: 0,
          metadata: {
            filename: file.input,
            fileSize: 0,
            format: "unknown",
            createdAt: new Date(),
            quality: file.quality || "medium",
            album: "unknown",
            artist: "unknown",
            artwork: [],
            title: "unknown",
          },
          errorMessage: `Batch processing error: ${error}`,
        });
      }
    }

    return results;
  }
}

// ===== DEMONSTRATION =====

class MediaProcessingDemo {
  private contentManager: MediaContentManager;

  constructor() {
    this.contentManager = new MediaContentManager();
  }

  public async runDemo(): Promise<void> {
    console.log(
      "=== Media Content Management System - Adapter Pattern Demo ===\n"
    );

    console.log(
      "Supported formats:",
      this.contentManager.getSupportedFormats().join(", ")
    );
    console.log();

    // Test different media types
    await this.testImageProcessing();
    await this.testVideoProcessing();
    await this.testAudioProcessing();
    await this.testBatchProcessing();
  }

  private async testImageProcessing(): Promise<void> {
    console.log("--- Image Processing Test ---");

    try {
      const result = await this.contentManager.processFile(
        "/uploads/photo.jpg",
        "/processed/photo_optimized.jpg",
        "high"
      );

      console.log(`Success: ${result.success}`);
      console.log(`Processing time: ${result.processingTime}ms`);
      console.log(`Output: ${result.outputPath}`);
      console.log(`Processor: ${this.contentManager.getProcessorInfo("jpg")}`);
      console.log();
    } catch (error) {
      console.error("Image processing failed:", error);
    }
  }

  private async testVideoProcessing(): Promise<void> {
    console.log("--- Video Processing Test ---");

    try {
      const result = await this.contentManager.processFile(
        "/uploads/movie.mp4",
        "/processed/movie_compressed.mp4",
        "ultra"
      );

      console.log(`Success: ${result.success}`);
      console.log(`Processing time: ${result.processingTime}ms`);
      console.log(`Output: ${result.outputPath}`);
      console.log(`Processor: ${this.contentManager.getProcessorInfo("mp4")}`);
      console.log();
    } catch (error) {
      console.error("Video processing failed:", error);
    }
  }

  private async testAudioProcessing(): Promise<void> {
    console.log("--- Audio Processing Test ---");

    try {
      const result = await this.contentManager.processFile(
        "/uploads/song.mp3",
        "/processed/song_enhanced.mp3",
        "medium"
      );

      console.log(`Success: ${result.success}`);
      console.log(`Processing time: ${result.processingTime}ms`);
      console.log(`Output: ${result.outputPath}`);
      console.log(`Processor: ${this.contentManager.getProcessorInfo("mp3")}`);
      console.log();
    } catch (error) {
      console.error("Audio processing failed:", error);
    }
  }

  private async testBatchProcessing(): Promise<void> {
    console.log("--- Batch Processing Test ---");

    const files = [
      {
        input: "/batch/image1.png",
        output: "/batch/processed/image1.png",
        quality: "high" as const,
      },
      {
        input: "/batch/video1.avi",
        output: "/batch/processed/video1.mp4",
        quality: "medium" as const,
      },
      {
        input: "/batch/audio1.wav",
        output: "/batch/processed/audio1.mp3",
        quality: "low" as const,
      },
    ];

    const results = await this.contentManager.processBatch(files);

    results.forEach((result, index) => {
      console.log(
        `File ${index + 1}: ${result.success ? "Success" : "Failed"} (${
          result.processingTime
        }ms)`
      );
    });
  }

  public async testMetadataExtraction(): Promise<void> {
    console.log("\n--- Metadata Extraction Test ---");

    const testFiles = [
      "/test/sample.jpg",
      "/test/video.mp4",
      "/test/audio.mp3",
    ];

    for (const file of testFiles) {
      try {
        const metadata = await this.contentManager.getFileMetadata(file);
        console.log(`${file}:`, {
          format: metadata.format,
          size: `${(metadata.fileSize / 1024 / 1024).toFixed(2)}MB`,
          duration: metadata.duration ? `${metadata.duration}s` : "N/A",
          dimensions: metadata.dimensions
            ? `${metadata.dimensions.width}x${metadata.dimensions.height}`
            : "N/A",
        });
      } catch (error) {
        console.error(`Failed to extract metadata from ${file}:`, error);
      }
    }
  }
}

// Run the demonstration
const demo = new MediaProcessingDemo();
demo.runDemo().then(() => demo.testMetadataExtraction());
