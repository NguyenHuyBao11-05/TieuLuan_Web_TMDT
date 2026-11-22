const coverColors = ['#7a3b2e', '#2f5d50', '#3d4f7c', '#8a6a2f', '#5b3a6b', '#2e6170', '#7c4a3a', '#44603a']

function BookCover({ book, size = 'normal', showDiscount = true }) {
  const discount = Math.round((1 - book.price / book.oldPrice) * 100)

  return (
    <div className={`book-cover book-cover-${size}`} style={{ backgroundColor: coverColors[book.id % coverColors.length] }}>
      {showDiscount && <span className="discount">-{discount}%</span>}
      <span className="cover-title">{book.title}</span>
      {size !== 'small' && <span className="cover-author">{book.author}</span>}
    </div>
  )
}

export default BookCover
