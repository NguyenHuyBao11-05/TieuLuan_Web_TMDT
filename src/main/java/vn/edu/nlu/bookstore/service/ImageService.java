package vn.edu.nlu.bookstore.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import vn.edu.nlu.bookstore.exception.ApiException;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Service
public class ImageService {

	private final Path folder;

	public ImageService(@Value("${app.upload-dir}") String uploadDir) {
		this.folder = Path.of(uploadDir).toAbsolutePath();
	}

	public String save(MultipartFile file) {
		String fileName = UUID.randomUUID() + getExtension(file);
		try {
			Files.createDirectories(folder);
			file.transferTo(folder.resolve(fileName));
		} catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
		return fileName;
	}

	public Resource load(String fileName) {
		Resource image = new FileSystemResource(folder.resolve(fileName));
		if (!image.exists()) {
			throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh");
		}
		return image;
	}

	public String getExtension(MultipartFile file) {
		byte[] header;
		try (InputStream input = file.getInputStream()) {
			header = input.readNBytes(12);
		} catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}

		String text = new String(header, StandardCharsets.ISO_8859_1);
		if (text.startsWith("\u00FF\u00D8\u00FF")) {
			return ".jpg";
		}
		if (text.startsWith("\u0089PNG")) {
			return ".png";
		}
		if (text.startsWith("RIFF") && text.endsWith("WEBP")) {
			return ".webp";
		}
		throw new ApiException(HttpStatus.BAD_REQUEST, "Chỉ nhận ảnh JPG, PNG hoặc WebP");
	}
}
