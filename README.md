# Website bán sách tích hợp gợi ý sách cá nhân hóa

Tiểu luận tốt nghiệp - Khoa Công nghệ Thông tin - Trường Đại học Nông Lâm TP.HCM

- Sinh viên: Nguyễn Huy Bảo - 23130022 - DH23DTC
- GVHD: TS. Nguyễn Thị Phương Trâm

## Công nghệ

- Backend: Java 21, Spring Boot, Spring Security (JWT), Spring Data JPA
- Frontend: ReactJS, Vite, React Router
- Cơ sở dữ liệu: MySQL 8
- Gợi ý sách: Collaborative Filtering (User-based, Item-based), Matrix Factorization (PureSVD)

## Cấu trúc thư mục

```
src/                    mã nguồn backend (Spring Boot)
frontend/               mã nguồn frontend (React)
docs/
  database/             script tạo cơ sở dữ liệu
  diagrams/             sơ đồ use case, hoạt động, tuần tự, lớp
  recommendation/       thử nghiệm thuật toán gợi ý (Jupyter Notebook)
  *.docx                tài liệu đặc tả, thiết kế, kế hoạch, báo cáo
```

## Cách chạy

1. Chạy file `docs/database/bookstore.sql` trong MySQL để tạo cơ sở dữ liệu, sau đó chạy lần lượt file `docs/database/sample_data.sql` (dữ liệu sách mẫu) và `docs/database/translations.sql` (các câu tiếng Anh đã dịch).
2. Sửa username, password MySQL trong `src/main/resources/application.properties`.
3. Tạo biến môi trường `JWT_SECRET`, giá trị là chuỗi Base64 32 byte. Có thể tạo bằng PowerShell:
   ```
   $b = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
   ```
4. (Không bắt buộc) Để tính phí và tạo vận đơn qua Giao Hàng Nhanh, đăng ký tài khoản thử nghiệm tại https://developer.ghn.dev rồi tạo hai biến môi trường `GHN_TOKEN` và `GHN_SHOP_ID`. Nếu không có, phí vận chuyển là 30.000đ.
5. Chạy backend: `./mvnw spring-boot:run` (cổng 8080).
6. Chạy frontend:
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Mở http://localhost:5173. Frontend gọi API qua đường dẫn `/api`, Vite tự chuyển tiếp sang backend ở cổng 8080.

## Thử nghiệm gợi ý

Dữ liệu Goodbooks-10k được tải tự động khi chạy.

- `docs/recommendation/cf_experiment.ipynb`: thực nghiệm 1, so sánh User-based và Item-based CF với gợi ý theo độ phổ biến. [Mở trên Colab](https://colab.research.google.com/github/NguyenHuyBao11-05/TieuLuan_Web_TMDT/blob/main/docs/recommendation/cf_experiment.ipynb)
- `docs/recommendation/model_comparison.ipynb`: thực nghiệm 2, thêm PureSVD, dò siêu tham số và chọn mô hình tốt nhất. [Mở trên Colab](https://colab.research.google.com/github/NguyenHuyBao11-05/TieuLuan_Web_TMDT/blob/main/docs/recommendation/model_comparison.ipynb)
- Chạy trên máy:
  ```
  pip install numpy pandas matplotlib scikit-learn notebook
  cd docs/recommendation
  jupyter notebook
  ```
