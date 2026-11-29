require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Provider = require('./models/Provider');
const ServiceRequest = require('./models/ServiceRequest');
const Review = require('./models/Review');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Provider.deleteMany(), ServiceRequest.deleteMany(), Review.deleteMany()]);

  await User.create({ name: 'Admin', email: 'admin@fixnear.com', password: 'Admin@123', role: 'admin' });
  const customers = [];
  for (const [n, e] of [['Riya Sharma', 'customer@fixnear.com'], ['Aman Verma', 'aman@fixnear.com'], ['Neha Singh', 'neha@fixnear.com']])
    customers.push(await User.create({ name: n, email: e, password: 'Customer@123', role: 'customer' }));

  const data = [
    ['Ramesh Kumar', 'ramesh@fixnear.com', 'Plumber', ['pipe repair', 'leakage', 'bathroom fitting'], 'Faridabad', 350, 'Experienced plumber for all household needs.'],
    ['Suresh Yadav', 'suresh@fixnear.com', 'Electrician', ['wiring', 'fan repair', 'inverter'], 'Faridabad', 400, 'Certified electrician, 8 years experience.'],
    ['Priya Mehta', 'priya@fixnear.com', 'Tutor', ['maths', 'physics', 'class 10-12'], 'Gurugram', 500, 'Maths and physics tutor for school students.'],
    ['Imran Khan', 'imran@fixnear.com', 'Plumber', ['water tank', 'geyser'], 'Delhi', 300, 'Quick and affordable plumbing service.'],
    ['Deepak Joshi', 'deepak@fixnear.com', 'Electrician', ['AC repair', 'switchboard'], 'Gurugram', 450, 'AC and switchboard specialist.'],
  ];
  const providers = [];
  for (const [name, email, cat, skills, area, rate, bio] of data) {
    const u = await User.create({ name, email, password: 'Provider@123', role: 'provider' });
    providers.push(await Provider.create({ user: u._id, serviceCategory: cat, skills, area, hourlyRate: rate, bio, phone: '9876543210' }));
  }

  const comments = ['Excellent work, very professional!', 'On time and polite.', 'Good job, fair price.', 'Solved the problem quickly.', 'Average experience.'];
  let i = 0;
  for (let p = 0; p < providers.length; p++) {
    const jobs = [6, 4, 3, 2, 1][p];
    for (let j = 0; j < jobs; j++) {
      const c = customers[(p + j) % customers.length];
      const job = await ServiceRequest.create({
        customer: c._id, provider: providers[p]._id, serviceType: providers[p].serviceCategory,
        description: 'Sample completed job', address: 'Sector ' + (10 + j) + ', ' + providers[p].area, status: 'completed',
      });
      await Review.create({ request: job._id, customer: c._id, provider: providers[p]._id, rating: [5, 4, 5, 4, 3][(i++) % 5], comment: comments[i % comments.length] });
    }
  }
  console.log('Seed complete.\nAdmin: admin@fixnear.com / Admin@123\nCustomer: customer@fixnear.com / Customer@123\nProvider: ramesh@fixnear.com / Provider@123');
  process.exit(0);
})();
