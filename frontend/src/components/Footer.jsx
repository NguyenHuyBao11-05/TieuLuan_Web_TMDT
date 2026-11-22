import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo logo-footer">
            <span className="logo-mark">B</span>
            <span className="logo-text">BookStore</span>
          </Link>
          <p className="footer-text">
            Nhà sách trực tuyến tích hợp hệ thống gợi ý sách cá nhân hóa.
          </p>
        </div>
        <div>
          <h3>Danh mục</h3>
          <Link to="/books?category=van-hoc">Văn học</Link>
          <Link to="/books?category=kinh-te">Kinh tế</Link>
          <Link to="/books?category=ky-nang-song">Kỹ năng sống</Link>
          <Link to="/books?category=thieu-nhi">Thiếu nhi</Link>
        </div>
        <div>
          <h3>Hỗ trợ</h3>
          <span>Hướng dẫn mua hàng</span>
          <span>Chính sách đổi trả</span>
          <span>Phương thức vận chuyển</span>
        </div>
        <div>
          <h3>Tài khoản</h3>
          <Link to="/login">Đăng nhập</Link>
          <Link to="/register">Đăng ký</Link>
          <Link to="/orders">Đơn hàng của tôi</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">Khóa luận tốt nghiệp - Khoa Công nghệ Thông tin - Trường Đại học Nông Lâm TP.HCM</div>
      </div>
    </footer>
  )
}

export default Footer
