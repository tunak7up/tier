using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace be.Interfaces
{
    public interface IFileService
    {
        Task<string> SaveAsync(IFormFile file, string subFolder = "");
        void Delete(string url);
    }
}