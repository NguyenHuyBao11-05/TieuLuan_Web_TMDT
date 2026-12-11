import { useEffect, useState } from 'react'
import { getCategories } from '../api/bookApi'

function useCategories() {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let active = true
    getCategories()
      .then((data) => {
        if (active) setCategories(data)
      })
      .catch(() => {
        if (active) setCategories([])
      })
    return () => {
      active = false
    }
  }, [])

  return categories
}

export default useCategories
