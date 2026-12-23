export function newAddressForm(user) {
  return { recipientName: user?.fullName || '', phone: user?.phone || '', addressLine: '', city: '' }
}

export function validateAddress(form) {
  const errors = {}
  if (!form.recipientName.trim()) errors.recipientName = 'errorRecipientName'
  if (!/^0[35789]\d{8}$/.test(form.phone.trim())) errors.phone = 'errorPhone'
  if (!form.addressLine.trim()) errors.addressLine = 'errorAddressLine'
  if (!form.city.trim()) errors.city = 'errorCity'
  return errors
}
