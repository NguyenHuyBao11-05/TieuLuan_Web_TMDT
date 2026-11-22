export const categories = [
  { id: 1, name: 'Văn học', slug: 'van-hoc', count: 1240 },
  { id: 2, name: 'Kinh tế', slug: 'kinh-te', count: 860 },
  { id: 3, name: 'Kỹ năng sống', slug: 'ky-nang-song', count: 715 },
  { id: 4, name: 'Thiếu nhi', slug: 'thieu-nhi', count: 930 },
  { id: 5, name: 'Lịch sử', slug: 'lich-su', count: 420 },
  { id: 6, name: 'Khoa học', slug: 'khoa-hoc', count: 380 },
]

export const books = [
  { id: 1, title: 'Nhà Giả Kim', author: 'Paulo Coelho', categoryId: 1, publisher: 'NXB Hội Nhà Văn', publishedYear: 2020, stock: 45, price: 79000, oldPrice: 99000, rating: 4.7, ratingCount: 2310, description: 'Câu chuyện về chàng chăn cừu Santiago rời quê hương đi tìm kho báu, và trên hành trình đó học được cách lắng nghe trái tim mình.' },
  { id: 2, title: 'Đắc Nhân Tâm', author: 'Dale Carnegie', categoryId: 3, publisher: 'NXB Tổng Hợp TP.HCM', publishedYear: 2021, stock: 60, price: 86000, oldPrice: 108000, rating: 4.6, ratingCount: 3120, description: 'Những nguyên tắc cơ bản trong giao tiếp và ứng xử để tạo thiện cảm, thuyết phục và gây ảnh hưởng tới người khác.' },
  { id: 3, title: 'Cây Cam Ngọt Của Tôi', author: 'José Mauro de Vasconcelos', categoryId: 1, publisher: 'NXB Hội Nhà Văn', publishedYear: 2020, stock: 32, price: 92000, oldPrice: 115000, rating: 4.8, ratingCount: 1875, description: 'Tuổi thơ nghèo khó nhưng giàu tưởng tượng của cậu bé Zezé và người bạn đặc biệt là cây cam ngọt sau nhà.' },
  { id: 4, title: 'Sapiens: Lược Sử Loài Người', author: 'Yuval Noah Harari', categoryId: 5, publisher: 'NXB Thế Giới', publishedYear: 2022, stock: 20, price: 189000, oldPrice: 239000, rating: 4.7, ratingCount: 1420, description: 'Hành trình của loài người từ thời săn bắt hái lượm, qua cách mạng nông nghiệp đến xã hội hiện đại.' },
  { id: 5, title: 'Tuổi Trẻ Đáng Giá Bao Nhiêu', author: 'Rosie Nguyễn', categoryId: 3, publisher: 'NXB Hội Nhà Văn', publishedYear: 2019, stock: 50, price: 72000, oldPrice: 90000, rating: 4.4, ratingCount: 1640, description: 'Những chia sẻ về việc học, đọc sách, đi và làm việc dành cho người trẻ đang tìm hướng đi cho mình.' },
  { id: 6, title: 'Rừng Na Uy', author: 'Haruki Murakami', categoryId: 1, publisher: 'NXB Hội Nhà Văn', publishedYear: 2021, stock: 18, price: 128000, oldPrice: 160000, rating: 4.5, ratingCount: 980, description: 'Ký ức của Toru Watanabe về tuổi trẻ, tình yêu và mất mát ở Tokyo cuối những năm 1960.' },
  { id: 7, title: 'Hoàng Tử Bé', author: 'Antoine de Saint-Exupéry', categoryId: 4, publisher: 'NXB Kim Đồng', publishedYear: 2022, stock: 70, price: 59000, oldPrice: 75000, rating: 4.8, ratingCount: 2050, description: 'Cuộc gặp gỡ giữa người phi công và cậu hoàng tử nhỏ đến từ một tiểu tinh cầu xa xôi.' },
  { id: 8, title: 'Mắt Biếc', author: 'Nguyễn Nhật Ánh', categoryId: 1, publisher: 'NXB Trẻ', publishedYear: 2019, stock: 40, price: 96000, oldPrice: 120000, rating: 4.7, ratingCount: 1530, description: 'Mối tình đơn phương của Ngạn dành cho Hà Lan, cô bạn có đôi mắt biếc ở làng Đo Đo.' },
  { id: 9, title: 'Cha Giàu Cha Nghèo', author: 'Robert Kiyosaki', categoryId: 2, publisher: 'NXB Trẻ', publishedYear: 2021, stock: 35, price: 98000, oldPrice: 125000, rating: 4.5, ratingCount: 1760, description: 'So sánh hai cách nghĩ về tiền bạc, từ đó giới thiệu khái niệm tài sản, tiêu sản và tự do tài chính.' },
  { id: 10, title: 'Nghĩ Giàu Và Làm Giàu', author: 'Napoleon Hill', categoryId: 2, publisher: 'NXB Tổng Hợp TP.HCM', publishedYear: 2020, stock: 25, price: 105000, oldPrice: 132000, rating: 4.4, ratingCount: 890, description: 'Mười ba nguyên tắc thành công được tổng kết từ việc phỏng vấn nhiều doanh nhân nổi tiếng.' },
  { id: 11, title: 'Lược Sử Thời Gian', author: 'Stephen Hawking', categoryId: 6, publisher: 'NXB Trẻ', publishedYear: 2021, stock: 15, price: 115000, oldPrice: 145000, rating: 4.6, ratingCount: 640, description: 'Giải thích dễ hiểu về vũ trụ, lỗ đen, thời gian và nguồn gốc của mọi thứ.' },
  { id: 12, title: 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', author: 'Nguyễn Nhật Ánh', categoryId: 1, publisher: 'NXB Trẻ', publishedYear: 2018, stock: 55, price: 102000, oldPrice: 128000, rating: 4.8, ratingCount: 2240, description: 'Tuổi thơ ở một làng quê nghèo qua lời kể của cậu bé Thiều, với những niềm vui, ghen tị và hối lỗi rất trẻ con.' },
  { id: 13, title: 'Thói Quen Nguyên Tử', author: 'James Clear', categoryId: 3, publisher: 'NXB Thế Giới', publishedYear: 2023, stock: 48, price: 145000, oldPrice: 189000, rating: 4.7, ratingCount: 1310, description: 'Cách xây dựng thói quen tốt và bỏ thói quen xấu bằng những thay đổi rất nhỏ mỗi ngày.' },
  { id: 14, title: 'Không Gia Đình', author: 'Hector Malot', categoryId: 4, publisher: 'NXB Kim Đồng', publishedYear: 2020, stock: 22, price: 135000, oldPrice: 168000, rating: 4.6, ratingCount: 720, description: 'Hành trình lưu lạc khắp nước Pháp của cậu bé Rémi cùng gánh xiếc rong của cụ Vitalis.' },
  { id: 15, title: 'Súng, Vi Trùng Và Thép', author: 'Jared Diamond', categoryId: 5, publisher: 'NXB Thế Giới', publishedYear: 2022, stock: 12, price: 210000, oldPrice: 265000, rating: 4.5, ratingCount: 410, description: 'Lý giải vì sao các nền văn minh phát triển không đồng đều dựa trên địa lý, cây trồng và vật nuôi.' },
  { id: 16, title: 'Tư Duy Nhanh Và Chậm', author: 'Daniel Kahneman', categoryId: 2, publisher: 'NXB Thế Giới', publishedYear: 2022, stock: 28, price: 179000, oldPrice: 225000, rating: 4.5, ratingCount: 760, description: 'Hai hệ thống tư duy của con người và những sai lệch thường gặp khi ra quyết định.' },
  { id: 17, title: 'Số Đỏ', author: 'Vũ Trọng Phụng', categoryId: 1, publisher: 'NXB Văn Học', publishedYear: 2019, stock: 30, price: 68000, oldPrice: 85000, rating: 4.4, ratingCount: 650, description: 'Tiểu thuyết trào phúng về Xuân Tóc Đỏ và xã hội thành thị Hà Nội những năm 1930.' },
  { id: 18, title: 'Dế Mèn Phiêu Lưu Ký', author: 'Tô Hoài', categoryId: 4, publisher: 'NXB Kim Đồng', publishedYear: 2021, stock: 80, price: 52000, oldPrice: 65000, rating: 4.8, ratingCount: 2480, description: 'Những chuyến phiêu lưu của chú Dế Mèn qua thế giới loài vật, từ đó trưởng thành hơn.' },
  { id: 19, title: 'Nhà Lãnh Đạo Không Chức Danh', author: 'Robin Sharma', categoryId: 3, publisher: 'NXB Trẻ', publishedYear: 2020, stock: 26, price: 88000, oldPrice: 110000, rating: 4.3, ratingCount: 540, description: 'Ai cũng có thể làm lãnh đạo trong công việc của mình mà không cần một chức danh.' },
  { id: 20, title: 'Kinh Tế Học Hài Hước', author: 'Steven D. Levitt', categoryId: 2, publisher: 'NXB Trẻ', publishedYear: 2021, stock: 19, price: 118000, oldPrice: 148000, rating: 4.3, ratingCount: 470, description: 'Dùng tư duy kinh tế học và dữ liệu để trả lời những câu hỏi đời thường tưởng như không liên quan.' },
  { id: 21, title: 'Vũ Trụ', author: 'Carl Sagan', categoryId: 6, publisher: 'NXB Thế Giới', publishedYear: 2022, stock: 14, price: 198000, oldPrice: 248000, rating: 4.7, ratingCount: 380, description: 'Chuyến du hành qua lịch sử khoa học, các thiên hà và vị trí của con người trong vũ trụ.' },
  { id: 22, title: 'Việt Nam Sử Lược', author: 'Trần Trọng Kim', categoryId: 5, publisher: 'NXB Văn Học', publishedYear: 2020, stock: 24, price: 165000, oldPrice: 205000, rating: 4.6, ratingCount: 590, description: 'Bộ sử viết bằng chữ quốc ngữ tóm lược lịch sử Việt Nam từ thời thượng cổ đến thời Pháp thuộc.' },
  { id: 23, title: 'Harry Potter Và Hòn Đá Phù Thủy', author: 'J.K. Rowling', categoryId: 4, publisher: 'NXB Trẻ', publishedYear: 2022, stock: 42, price: 155000, oldPrice: 195000, rating: 4.9, ratingCount: 3050, description: 'Năm học đầu tiên của Harry Potter tại trường Hogwarts và bí mật về hòn đá phù thủy.' },
  { id: 24, title: 'Gen: Lịch Sử Và Tương Lai', author: 'Siddhartha Mukherjee', categoryId: 6, publisher: 'NXB Tri Thức', publishedYear: 2021, stock: 10, price: 245000, oldPrice: 299000, rating: 4.6, ratingCount: 290, description: 'Lịch sử ngành di truyền học từ Mendel đến công nghệ chỉnh sửa gen hiện nay.' },
]

export const reviews = [
  { id: 1, bookId: 1, userName: 'Minh Anh', rating: 5, comment: 'Sách hay, đọc nhiều lần vẫn thấy có ý nghĩa mới.', date: '2026-10-12' },
  { id: 2, bookId: 1, userName: 'Quốc Huy', rating: 4, comment: 'Giấy đẹp, giao hàng nhanh. Nội dung nhẹ nhàng.', date: '2026-10-05' },
  { id: 3, bookId: 3, userName: 'Thu Trang', rating: 5, comment: 'Đọc xong khóc mấy lần, rất đáng đọc.', date: '2026-11-02' },
  { id: 4, bookId: 2, userName: 'Hoàng Nam', rating: 4, comment: 'Nhiều bài học áp dụng được trong công việc.', date: '2026-09-20' },
  { id: 5, bookId: 23, userName: 'Bảo Ngọc', rating: 5, comment: 'Bản dịch tốt, bìa đẹp, con mình rất thích.', date: '2026-11-08' },
  { id: 6, bookId: 13, userName: 'Đức Thịnh', rating: 5, comment: 'Ngắn gọn, dễ làm theo.', date: '2026-10-28' },
]

export const recommendedIds = [3, 12, 6, 8, 7, 14]
export const newBookIds = [13, 16, 4, 11, 15, 5]
export const bestSellerIds = [2, 1, 9, 3, 10, 5]

export function getBookById(id) {
  return books.find((book) => book.id === Number(id))
}

export function getBooksByIds(ids) {
  return ids.map((id) => getBookById(id))
}

export function getCategoryById(id) {
  return categories.find((category) => category.id === id)
}

export function getCategoryBySlug(slug) {
  return categories.find((category) => category.slug === slug)
}

export function getReviewsByBookId(bookId) {
  return reviews.filter((review) => review.bookId === bookId)
}

export function getRelatedBooks(book, limit = 6) {
  const sameCategory = books.filter((b) => b.id !== book.id && b.categoryId === book.categoryId)
  const others = books.filter((b) => b.id !== book.id && b.categoryId !== book.categoryId)
  return [...sameCategory, ...others].slice(0, limit)
}
