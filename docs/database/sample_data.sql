USE bookstore_db;

SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM book_categories;
DELETE FROM books;
DELETE FROM categories;
DELETE FROM publishers;
DELETE FROM authors;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO categories (id, name, slug) VALUES
    (1, 'Văn học', 'van-hoc'),
    (2, 'Kinh tế', 'kinh-te'),
    (3, 'Kỹ năng sống', 'ky-nang-song'),
    (4, 'Thiếu nhi', 'thieu-nhi'),
    (5, 'Lịch sử', 'lich-su'),
    (6, 'Khoa học', 'khoa-hoc');

INSERT INTO authors (id, name) VALUES
    (1, 'Paulo Coelho'),
    (2, 'Dale Carnegie'),
    (3, 'José Mauro de Vasconcelos'),
    (4, 'Yuval Noah Harari'),
    (5, 'Rosie Nguyễn'),
    (6, 'Haruki Murakami'),
    (7, 'Antoine de Saint-Exupéry'),
    (8, 'Nguyễn Nhật Ánh'),
    (9, 'Robert Kiyosaki'),
    (10, 'Napoleon Hill'),
    (11, 'Stephen Hawking'),
    (12, 'James Clear'),
    (13, 'Hector Malot'),
    (14, 'Jared Diamond'),
    (15, 'Daniel Kahneman'),
    (16, 'Vũ Trọng Phụng'),
    (17, 'Tô Hoài'),
    (18, 'Robin Sharma'),
    (19, 'Steven D. Levitt'),
    (20, 'Carl Sagan'),
    (21, 'Trần Trọng Kim'),
    (22, 'J.K. Rowling'),
    (23, 'Siddhartha Mukherjee');

INSERT INTO publishers (id, name) VALUES
    (1, 'NXB Hội Nhà Văn'),
    (2, 'NXB Tổng Hợp TP.HCM'),
    (3, 'NXB Thế Giới'),
    (4, 'NXB Kim Đồng'),
    (5, 'NXB Trẻ'),
    (6, 'NXB Văn Học'),
    (7, 'NXB Tri Thức');

INSERT INTO books (id, title, description, author_id, publisher_id, price, original_price, stock_quantity, published_year, average_rating, rating_count) VALUES
    (1, 'Nhà Giả Kim', 'Câu chuyện về chàng chăn cừu Santiago rời quê hương đi tìm kho báu, và trên hành trình đó học được cách lắng nghe trái tim mình.', 1, 1, 79000, 99000, 45, 2020, 4.7, 2310),
    (2, 'Đắc Nhân Tâm', 'Những nguyên tắc cơ bản trong giao tiếp và ứng xử để tạo thiện cảm, thuyết phục và gây ảnh hưởng tới người khác.', 2, 2, 86000, 108000, 60, 2021, 4.6, 3120),
    (3, 'Cây Cam Ngọt Của Tôi', 'Tuổi thơ nghèo khó nhưng giàu tưởng tượng của cậu bé Zezé và người bạn đặc biệt là cây cam ngọt sau nhà.', 3, 1, 92000, 115000, 32, 2020, 4.8, 1875),
    (4, 'Sapiens: Lược Sử Loài Người', 'Hành trình của loài người từ thời săn bắt hái lượm, qua cách mạng nông nghiệp đến xã hội hiện đại.', 4, 3, 189000, 239000, 20, 2022, 4.7, 1420),
    (5, 'Tuổi Trẻ Đáng Giá Bao Nhiêu', 'Những chia sẻ về việc học, đọc sách, đi và làm việc dành cho người trẻ đang tìm hướng đi cho mình.', 5, 1, 72000, 90000, 50, 2019, 4.4, 1640),
    (6, 'Rừng Na Uy', 'Ký ức của Toru Watanabe về tuổi trẻ, tình yêu và mất mát ở Tokyo cuối những năm 1960.', 6, 1, 128000, 160000, 18, 2021, 4.5, 980),
    (7, 'Hoàng Tử Bé', 'Cuộc gặp gỡ giữa người phi công và cậu hoàng tử nhỏ đến từ một tiểu tinh cầu xa xôi.', 7, 4, 59000, 75000, 70, 2022, 4.8, 2050),
    (8, 'Mắt Biếc', 'Mối tình đơn phương của Ngạn dành cho Hà Lan, cô bạn có đôi mắt biếc ở làng Đo Đo.', 8, 5, 96000, 120000, 40, 2019, 4.7, 1530),
    (9, 'Cha Giàu Cha Nghèo', 'So sánh hai cách nghĩ về tiền bạc, từ đó giới thiệu khái niệm tài sản, tiêu sản và tự do tài chính.', 9, 5, 98000, 125000, 35, 2021, 4.5, 1760),
    (10, 'Nghĩ Giàu Và Làm Giàu', 'Mười ba nguyên tắc thành công được tổng kết từ việc phỏng vấn nhiều doanh nhân nổi tiếng.', 10, 2, 105000, 132000, 25, 2020, 4.4, 890),
    (11, 'Lược Sử Thời Gian', 'Giải thích dễ hiểu về vũ trụ, lỗ đen, thời gian và nguồn gốc của mọi thứ.', 11, 5, 115000, 145000, 15, 2021, 4.6, 640),
    (12, 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', 'Tuổi thơ ở một làng quê nghèo qua lời kể của cậu bé Thiều, với những niềm vui, ghen tị và hối lỗi rất trẻ con.', 8, 5, 102000, 128000, 55, 2018, 4.8, 2240),
    (13, 'Thói Quen Nguyên Tử', 'Cách xây dựng thói quen tốt và bỏ thói quen xấu bằng những thay đổi rất nhỏ mỗi ngày.', 12, 3, 145000, 189000, 48, 2023, 4.7, 1310),
    (14, 'Không Gia Đình', 'Hành trình lưu lạc khắp nước Pháp của cậu bé Rémi cùng gánh xiếc rong của cụ Vitalis.', 13, 4, 135000, 168000, 22, 2020, 4.6, 720),
    (15, 'Súng, Vi Trùng Và Thép', 'Lý giải vì sao các nền văn minh phát triển không đồng đều dựa trên địa lý, cây trồng và vật nuôi.', 14, 3, 210000, 265000, 12, 2022, 4.5, 410),
    (16, 'Tư Duy Nhanh Và Chậm', 'Hai hệ thống tư duy của con người và những sai lệch thường gặp khi ra quyết định.', 15, 3, 179000, 225000, 28, 2022, 4.5, 760),
    (17, 'Số Đỏ', 'Tiểu thuyết trào phúng về Xuân Tóc Đỏ và xã hội thành thị Hà Nội những năm 1930.', 16, 6, 68000, 85000, 30, 2019, 4.4, 650),
    (18, 'Dế Mèn Phiêu Lưu Ký', 'Những chuyến phiêu lưu của chú Dế Mèn qua thế giới loài vật, từ đó trưởng thành hơn.', 17, 4, 52000, 65000, 80, 2021, 4.8, 2480),
    (19, 'Nhà Lãnh Đạo Không Chức Danh', 'Ai cũng có thể làm lãnh đạo trong công việc của mình mà không cần một chức danh.', 18, 5, 88000, 110000, 26, 2020, 4.3, 540),
    (20, 'Kinh Tế Học Hài Hước', 'Dùng tư duy kinh tế học và dữ liệu để trả lời những câu hỏi đời thường tưởng như không liên quan.', 19, 5, 118000, 148000, 19, 2021, 4.3, 470),
    (21, 'Vũ Trụ', 'Chuyến du hành qua lịch sử khoa học, các thiên hà và vị trí của con người trong vũ trụ.', 20, 3, 198000, 248000, 14, 2022, 4.7, 380),
    (22, 'Việt Nam Sử Lược', 'Bộ sử viết bằng chữ quốc ngữ tóm lược lịch sử Việt Nam từ thời thượng cổ đến thời Pháp thuộc.', 21, 6, 165000, 205000, 24, 2020, 4.6, 590),
    (23, 'Harry Potter Và Hòn Đá Phù Thủy', 'Năm học đầu tiên của Harry Potter tại trường Hogwarts và bí mật về hòn đá phù thủy.', 22, 5, 155000, 195000, 42, 2022, 4.9, 3050),
    (24, 'Gen: Lịch Sử Và Tương Lai', 'Lịch sử ngành di truyền học từ Mendel đến công nghệ chỉnh sửa gen hiện nay.', 23, 7, 245000, 299000, 10, 2021, 4.6, 290);

INSERT INTO book_categories (book_id, category_id) VALUES
    (1, 1),
    (2, 3),
    (3, 1),
    (4, 5),
    (5, 3),
    (6, 1),
    (7, 4),
    (8, 1),
    (9, 2),
    (10, 2),
    (11, 6),
    (12, 1),
    (13, 3),
    (14, 4),
    (15, 5),
    (16, 2),
    (17, 1),
    (18, 4),
    (19, 3),
    (20, 2),
    (21, 6),
    (22, 5),
    (23, 4),
    (24, 6);

INSERT INTO users (last_name, first_name, email, password_hash, role) VALUES
    ('Quản trị', 'Admin', 'admin1105@gmail.com', '$2a$10$0.7FlZJ0/XkiD4zttpy5dOcQqPc3EcUrw3B750fSN/odZWYVapvpq', 'ADMIN')
ON DUPLICATE KEY UPDATE role = 'ADMIN';
