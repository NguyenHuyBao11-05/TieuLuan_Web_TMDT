import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Modal from '../components/Modal'

const ModalContext = createContext(null)

export function ModalProvider({ children }) {
  const { key } = useLocation()
  const [modal, setModal] = useState(null)

  useEffect(() => {
    return () => setModal(null)
  }, [key])

  const openModal = (options) => new Promise((resolve) => setModal({ ...options, resolve }))

  const closeModal = (result) => {
    modal.resolve(result)
    setModal(null)
  }

  return (
    <ModalContext.Provider value={openModal}>
      {children}
      {modal && <Modal {...modal} onClose={closeModal} />}
    </ModalContext.Provider>
  )
}

export function useModal() {
  return useContext(ModalContext)
}
