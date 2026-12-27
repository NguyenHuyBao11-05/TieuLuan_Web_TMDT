export function newAddressForm(user) {
  return { recipientName: user?.fullName || '', phone: user?.phone || '', provinceCode: null, wardCode: null, addressLine: '' }
}

export function validateAddress(form) {
  const errors = {}
  if (!form.recipientName.trim()) errors.recipientName = 'errorRecipientName'
  if (!/^0[35789]\d{8}$/.test(form.phone.trim())) errors.phone = 'errorPhone'
  if (!form.provinceCode) errors.provinceCode = 'errorCity'
  if (!form.wardCode) errors.wardCode = 'errorWard'
  if (!form.addressLine.trim()) errors.addressLine = 'errorAddressLine'
  return errors
}

export function formatAddress({ addressLine, ward, city }) {
  return [addressLine, ward, city].filter(Boolean).join(', ')
}
