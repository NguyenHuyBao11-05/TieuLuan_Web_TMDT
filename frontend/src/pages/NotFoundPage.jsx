import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="page empty card">
      <h1 className="page-title">Không tìm thấy trang</h1>
      <p className="muted">Trang bạn tìm không tồn tại hoặc đã bị xóa.</p>
      <Link to="/" className="button">Về trang chủ</Link>
    </div>
  )
}

export default NotFoundPage
