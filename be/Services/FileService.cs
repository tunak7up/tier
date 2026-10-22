using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Interfaces;

namespace be.Services
{
    public class FileService : IFileService
    {
        private static readonly string[] Allowed = { ".jpg", ".jpeg", ".png", ".webp", ".gif" };
        private const long MaxSize = 5 * 1024 * 1024; // 5MB
        private readonly string _root;

        public FileService(IWebHostEnvironment env)
        {
            _root = Path.Combine(env.ContentRootPath, "wwwroot", "uploads");
        }

        public async Task<string> SaveAsync(IFormFile file, string subFolder = "")
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("File rỗng");
            if (file.Length > MaxSize)
                throw new ArgumentException("File vượt quá 5MB");

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!Allowed.Contains(ext))
                throw new ArgumentException("Định dạng file không được hỗ trợ");

            var folder = Path.Combine(_root, subFolder);
            Directory.CreateDirectory(folder);

            var fileName = $"{Guid.NewGuid()}{ext}";
            var fullPath = Path.Combine(folder, fileName);

            await using var stream = new FileStream(fullPath, FileMode.Create);
            await file.CopyToAsync(stream);

            var relative = string.IsNullOrEmpty(subFolder)
                ? $"/uploads/{fileName}"
                : $"/uploads/{subFolder}/{fileName}";
            return relative; // lưu chuỗi này vào DB
        }

        public void Delete(string url)
        {
            if (string.IsNullOrWhiteSpace(url)) return;
            var path = Path.Combine(_root, "..", url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
            var full = Path.GetFullPath(path);
            if (full.StartsWith(Path.GetFullPath(_root)) && File.Exists(full))
                File.Delete(full);
        }
    }
}