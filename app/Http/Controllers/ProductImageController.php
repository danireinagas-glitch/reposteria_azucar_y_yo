<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProductImageController extends Controller
{
    public function __invoke(string $filename): StreamedResponse
    {
        abort_unless(
            preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9_-]*\.(?:jpg|jpeg|png|webp)\z/i', $filename) === 1,
            404
        );

        $path = config('images.product_directory').'/'.$filename;
        $disk = Storage::disk(config('images.public_disk'));
        abort_unless($disk->exists($path), 404);

        return $disk->response($path, $filename, [
            'Cache-Control' => 'public, max-age=86400',
            'Content-Type' => match (strtolower(pathinfo($filename, PATHINFO_EXTENSION))) {
                'jpg', 'jpeg' => 'image/jpeg',
                'png' => 'image/png',
                'webp' => 'image/webp',
            },
            'X-Content-Type-Options' => 'nosniff',
        ], 'inline');
    }
}
