import convert from 'heic-convert';
import sharp from 'sharp';

/**
 * POST /api/convert-image
 * 
 * Converts HEIC/HEIF images to JPEG.
 * Uses heic-convert for HEIC files (bundles its own decoder).
 * Uses sharp for other formats.
 */
export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return new Response(
        JSON.stringify({ error: 'No image provided' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get image data as buffer
    const bytes = await image.arrayBuffer();
    const inputBuffer = Buffer.from(bytes);

    console.log('Converting image:', {
      name: image.name,
      type: image.type,
      size: image.size,
    });

    let jpegBuffer: Buffer;

    // Check if this is a HEIC/HEIF file
    const isHeic = 
      image.type === 'image/heic' || 
      image.type === 'image/heif' ||
      image.name?.toLowerCase().endsWith('.heic') ||
      image.name?.toLowerCase().endsWith('.heif') ||
      // Check magic bytes for HEIC (ftyp followed by heic, mif1, etc.)
      (inputBuffer.length > 12 && inputBuffer.toString('utf8', 4, 8) === 'ftyp');

    if (isHeic) {
      console.log('Detected HEIC format, using heic-convert...');
      
      try {
        // Use heic-convert which bundles its own libheif decoder
        const outputBuffer = await convert({
          buffer: inputBuffer,
          format: 'JPEG',
          quality: 0.85,
        });
        
        jpegBuffer = Buffer.from(outputBuffer);
        console.log('HEIC conversion successful:', { outputSize: jpegBuffer.length });
      } catch (heicError) {
        console.error('heic-convert failed:', heicError);
        throw new Error(`HEIC conversion failed: ${heicError instanceof Error ? heicError.message : 'Unknown error'}`);
      }
    } else {
      // Use sharp for non-HEIC images
      console.log('Using sharp for non-HEIC image...');
      jpegBuffer = await sharp(inputBuffer)
        .jpeg({ quality: 85 })
        .toBuffer();
    }

    // Convert to base64
    const base64 = jpegBuffer.toString('base64');
    const dataUrl = `data:image/jpeg;base64,${base64}`;

    return new Response(
      JSON.stringify({
        success: true,
        image: dataUrl,
        originalType: image.type,
        originalSize: image.size,
        convertedSize: jpegBuffer.length,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Image conversion error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return new Response(
      JSON.stringify({ 
        error: `Failed to convert image: ${errorMessage}`,
        details: errorMessage,
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
