function createUniqueCustomer(prefix = 'sqa.user') {
  const uniqueSuffix = `${Date.now()}.${Math.floor(Math.random() * 10000)}`;
  return {
    gender: 'M',
    firstName: 'Demo',
    lastName: 'Tester',
    email: `${prefix}.${uniqueSuffix}@example.com`,
    password: 'Password123!',
    billing: {
      country: 'United States',
      city: 'Austin',
      address1: '100 Main Street',
      zipCode: '78701',
      phone: '5551234567',
    },
  };
}

function createInvalidCredentials() {
  return {
    email: `nonexistent.${Date.now()}@example.com`,
    password: 'WrongPassword!999',
  };
}

module.exports = {
  createUniqueCustomer,
  createInvalidCredentials,
};
