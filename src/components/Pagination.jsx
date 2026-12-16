const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel = 'Phân trang khóa học',
  className = 'py-4',
}) => {
  if (totalPages <= 1) return null

  const pageItems = []

  if (totalPages <= 7) {
    for (let page = 1; page <= totalPages; page += 1) {
      pageItems.push(page)
    }
  } else {
    pageItems.push(1)

    if (currentPage > 4) pageItems.push('start-gap')

    const firstVisiblePage = Math.max(2, currentPage - 1)
    const lastVisiblePage = Math.min(totalPages - 1, currentPage + 1)
    for (let page = firstVisiblePage; page <= lastVisiblePage; page += 1) {
      pageItems.push(page)
    }

    if (currentPage < totalPages - 3) pageItems.push('end-gap')
    pageItems.push(totalPages)
  }

  return (
    <nav className={className} aria-label={ariaLabel}>
      <ul className='pagination justify-content-center mb-0'>
        <li className={`page-item${currentPage === 1 ? ' disabled' : ''}`}>
          <button
            className='page-link'
            type='button'
            aria-label='Trang trước'
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <i className='fa-solid fa-chevron-left' aria-hidden='true'></i>
          </button>
        </li>

        {pageItems.map((page) =>
          typeof page === 'number' ? (
            <li
              className={`page-item${page === currentPage ? ' active' : ''}`}
              key={page}
            >
              <button
                className='page-link'
                type='button'
                aria-current={page === currentPage ? 'page' : undefined}
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            </li>
          ) : (
            <li className='page-item disabled' key={page}>
              <span className='page-link' aria-hidden='true'>…</span>
            </li>
          ),
        )}

        <li className={`page-item${currentPage === totalPages ? ' disabled' : ''}`}>
          <button
            className='page-link'
            type='button'
            aria-label='Trang sau'
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            <i className='fa-solid fa-chevron-right' aria-hidden='true'></i>
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default Pagination
