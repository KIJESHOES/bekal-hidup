const PROFILE_FIELDS = [
  ['name', 'Nama lengkap'],
  ['email', 'Email'],
  ['phone', 'Nomor telepon'],
  ['gender', 'Jenis kelamin'],
  ['birth_date', 'Tanggal lahir'],
  ['marital_status', 'Status pernikahan'],
  ['identity_number', 'Nomor identitas'],
  ['address', 'Alamat'],
  ['city', 'Kota'],
  ['postal_code', 'Kode pos'],
];

function getMissingProfileFields(user, beneficiaryCount = 0) {
  const missing = PROFILE_FIELDS.filter(([field]) => {
    const value = user?.[field];
    return value === null || value === undefined || String(value).trim() === '';
  }).map(([, label]) => label);

  if (beneficiaryCount < 1) missing.push('Ahli waris');
  return missing;
}

function isProfileComplete(user, beneficiaryCount = 0) {
  return getMissingProfileFields(user, beneficiaryCount).length === 0;
}

module.exports = { PROFILE_FIELDS, getMissingProfileFields, isProfileComplete };
