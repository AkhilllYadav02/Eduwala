export declare class UploadController {
    uploadImage(file: Express.Multer.File): {
        url: string;
        filename: string;
        mimetype: string;
        size: number;
    };
    uploadVideo(file: Express.Multer.File): {
        url: string;
        filename: string;
        mimetype: string;
        size: number;
    };
}
