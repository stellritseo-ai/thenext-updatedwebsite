import {
  v2 as cloudinary,
  UploadApiOptions,
  UploadApiResponse,
} from "cloudinary";

let configured = false;

export function getCloudinary() {
  if (!configured) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error(
        "Missing Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)."
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
}

export async function uploadMediaBuffer(
  buffer: Buffer,
  options: {
    folder?: string;
    resourceType?: "auto" | "image" | "video" | "raw";
    publicId?: string;
  } = {}
): Promise<UploadApiResponse> {
  const cld = getCloudinary();
  const uploadOptions: UploadApiOptions = {
    folder: options.folder || "nextlevelhandy",
    resource_type: options.resourceType || "auto",
    public_id: options.publicId,
  };

  return new Promise((resolve, reject) => {
    const stream = cld.uploader.upload_stream(uploadOptions, (err, result) => {
      if (err || !result) {
        reject(err || new Error("Cloudinary upload returned an empty result."));
        return;
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

export async function deleteMedia(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
) {
  const cld = getCloudinary();
  return cld.uploader.destroy(publicId, { resource_type: resourceType });
}

export async function pingCloudinary() {
  const cld = getCloudinary();
  return cld.api.ping();
}
