// Demo data for local development: users, listings, appointments, leads,
// subscribers, activity log and the NVIDIA model catalog.
// Safe by design: refuses to run unless the target database name ends in
// "_local" or "_demo", and does nothing if demo data already exists.
//   node scripts/seedDemoData.js
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
dotenv.config({ path: './.env.local' });
dotenv.config();

const DEMO_DOMAIN = '@buildiq.com';
const at = (day, time) => new Date(`${day}T${time}:00+05:30`);
const daysAgo = n => new Date(Date.now() - n * 86400000);
const IMG = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const PHOTOS = {
  house: ['photo-1560518883-ce09059eeffa', 'photo-1564013799919-ab600027ffc6'],
  villa: ['photo-1512917774080-9991f1c4c750', 'photo-1613490493576-7fde63acd811'],
  flat: ['photo-1545324418-cc1a3fa10c00', 'photo-1502672260266-1c1ef2d93688'],
  studio: ['photo-1522708323590-d24dbb6b0267', 'photo-1560448204-e02f11c3d0e2'],
  commercial: ['photo-1497366216548-37526070297c', 'photo-1497366811353-6870744d04b2'],
  plot: ['photo-1500382017468-9049fed747ef', 'photo-1506744038136-46273834b3fb'],
};
const photos = key => PHOTOS[key].map(IMG);
// Hand-picked, varied photos per listing (cover first).
const IMAGE_IDS_BY_TITLE = {
  "Skyline 3BHK Apartment in Malviya Nagar": [
    "photo-1574362848149-11496d93a7c7",
    "photo-1493809842364-78817add7ffb",
    "photo-1600121848594-d8644e57abab"
  ],
  "Palm Grove Villa with Private Garden": [
    "photo-1613977257363-707ba9348227",
    "photo-1582268611958-ebfd161ef9cf",
    "photo-1600210492486-724fe5c67fb0"
  ],
  "Modern Studio near RS Puram": [
    "photo-1600607687939-ce8a6c25118c",
    "photo-1522771739844-6a9f6d5f14af",
    "photo-1556911220-bff31c812dba"
  ],
  "Heritage Independent House in Hazratganj": [
    "photo-1570129477492-45c003edd2be",
    "photo-1583608205776-bfd35f0d9f83",
    "photo-1560185007-cde436f6a4d0"
  ],
  "Luxury Penthouse with Terrace Pool": [
    "photo-1600596542815-ffad4c1539a9",
    "photo-1564078516393-cf04bd966897",
    "photo-1565182999561-18d7dc61c393"
  ],
  "Grade-A Office Space in Dharampeth": [
    "photo-1486406146926-c627a92ad1ab",
    "photo-1497366216548-37526070297c"
  ],
  "Residential Plot in Gated Layout": [
    "photo-1512699355324-f07e3106dae5",
    "photo-1500382017468-9049fed747ef"
  ],
  "2BHK Family Flat near Marine Drive": [
    "photo-1460317442991-0ec209397118",
    "photo-1600121848594-d8644e57abab"
  ],
  "3BHK Rental on Race Course Road": [
    "photo-1515263487990-61b07816b324",
    "photo-1540518614846-7eded433c457",
    "photo-1507089947368-19c1da9775ae"
  ],
  "Garden Villa in Gomti Nagar": [
    "photo-1580587771525-78b9dba3b914",
    "photo-1523217582562-09d0def993a6"
  ],
  "2BHK Flat in Kakkanad": [
    "photo-1448630360428-65456885c650",
    "photo-1560185007-cde436f6a4d0"
  ],
  "Compact Studio in Mansarovar": [
    "photo-1522771739844-6a9f6d5f14af",
    "photo-1556911220-bff31c812dba"
  ],
  "Spacious House in Sector 35": [
    "photo-1494526585095-c41746248156",
    "photo-1567496898669-ee935f5f647a"
  ],
  "Plot Near Airport (Unverified)": [
    "photo-1506744038136-46273834b3fb"
  ]
};
const imagesFor = title => (IMAGE_IDS_BY_TITLE[title] || []).map(IMG);


try {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await mongoose.connect(process.env.MONGO_URI);
  const dbName = mongoose.connection.name;
  if (!/_(local|demo)$/.test(dbName)) throw new Error(`Refusing to seed "${dbName}": database name must end in _local or _demo`);

  const { default: User } = await import('../models/userModel.js');
  const { default: Property } = await import('../models/propertyModel.js');
  const { default: Appointment } = await import('../models/appointmentModel.js');
  const { default: Form } = await import('../models/formModel.js');
  const { default: News } = await import('../models/newsModel.js');
  const { default: AdminActivityLog } = await import('../models/adminActivityLogModel.js');
  const { default: AIModel } = await import('../models/aiModelModel.js');

  if (await User.exists({ email: new RegExp(`${DEMO_DOMAIN.replace('.', '\\.')}$`) })) {
    console.log(`Demo data already present in "${dbName}". Nothing to do.`);
  } else {
    const hash = await bcrypt.hash('Demo@12345', 10);

    // ── Users ────────────────────────────────────────────────────────────
    const users = await User.insertMany([
      { name: 'Orion', email: `orion${DEMO_DOMAIN}`, status: 'active', isEmailVerified: true, lastActive: daysAgo(0) },
    ].map(u => ({ ...u, password: hash })));
    const [priya] = users;

    // ── Properties ───────────────────────────────────────────────────────
    const common = { status: 'active', marketStatus: 'available', publishedAt: daysAgo(20), bookingFence: 0 };
    const amen = {
      full: ['Parking', 'Gym', 'Swimming Pool', '24x7 Security', 'Power Backup', 'Clubhouse'],
      mid: ['Parking', 'Lift', '24x7 Security', 'Power Backup', 'Park'],
      basic: ['Parking', 'Lift', 'Water Supply'],
    };
    const props = await Property.insertMany([
      { ...common, title: 'Skyline 3BHK Apartment in Malviya Nagar', location: 'Malviya Nagar, Jaipur', price: 38500000, beds: 3, baths: 3, sqft: 1650, type: 'Flat', availability: 'sale', purpose: 'sale', image: imagesFor('Skyline 3BHK Apartment in Malviya Nagar'), description: 'Park-facing three bedroom apartment on a high floor with modular kitchen, vitrified flooring and two covered parking slots, close to Bandra C-Scheme.', amenities: amen.full, phone: '+91 98200 11001', googleMapLink: 'https://maps.google.com/?q=Bandra+West+Jaipur' },
      { ...common, title: 'Palm Grove Villa with Private Garden', location: 'Vijay Nagar, Indore', price: 29500000, beds: 4, baths: 4, sqft: 3200, type: 'Villa', availability: 'sale', purpose: 'sale', image: imagesFor('Palm Grove Villa with Private Garden'), description: 'Gated-community villa with a private garden, home theatre room and rooftop deck. Ten minutes from the IT Park and top schools.', amenities: amen.full, phone: '+91 98450 22002', googleMapLink: 'https://maps.google.com/?q=Vijay Nagar+Indore' },
      { ...common, title: 'Modern Studio near RS Puram', location: 'RS Puram, Coimbatore', price: 28000, beds: 1, baths: 1, sqft: 520, type: 'Studio', availability: 'rent', purpose: 'rent', image: imagesFor('Modern Studio near RS Puram'), description: 'Fully furnished studio for working professionals, walking distance to RS Puram market. Includes high-speed internet and housekeeping.', amenities: amen.mid, phone: '+91 99890 33003', googleMapLink: 'https://maps.google.com/?q=Madhapur+Coimbatore' },
      { ...common, title: 'Heritage Independent House in Hazratganj', location: 'Hazratganj, Lucknow', price: 21000000, beds: 4, baths: 3, sqft: 2400, type: 'House', availability: 'sale', purpose: 'sale', image: imagesFor('Heritage Independent House in Hazratganj'), description: 'Well-kept independent house on a quiet tree-lined street, five minutes from Gomti river front.', amenities: amen.mid, phone: '+91 98400 44004', googleMapLink: 'https://maps.google.com/?q=Hazratganj+Lucknow' },
      { ...common, title: 'Luxury Penthouse with Terrace Pool', location: 'Sector 17, Chandigarh', price: 52000000, beds: 4, baths: 5, sqft: 4100, type: 'Penthouse', availability: 'sale', purpose: 'sale', image: imagesFor('Luxury Penthouse with Terrace Pool'), description: 'Duplex penthouse with a private terrace pool, smart-home automation and panoramic views over the city.', amenities: amen.full, phone: '+91 98220 55005', googleMapLink: 'https://maps.google.com/?q=Koregaon+Park+Chandigarh' },
      { ...common, title: 'Grade-A Office Space in Dharampeth', location: 'Dharampeth, Nagpur', price: 185000, beds: 0, baths: 4, sqft: 5200, type: 'Commercial', availability: 'rent', purpose: 'rent', image: imagesFor('Grade-A Office Space in Dharampeth'), description: 'Plug-and-play office floor with 60 workstations, two conference rooms, cafeteria access and 24x7 power backup.', amenities: ['Parking', 'Lift', 'Power Backup', '24x7 Security', 'Cafeteria'], phone: '+91 98100 66006', googleMapLink: 'https://maps.google.com/?q=DLF+Cyber+City+Nagpur' },
      { ...common, title: 'Residential Plot in Gated Layout', location: 'Bypass Road, Indore', price: 9800000, beds: 0, baths: 0, sqft: 2400, type: 'Plot', availability: 'sale', purpose: 'sale', image: imagesFor('Residential Plot in Gated Layout'), description: 'BMRDA-approved corner plot with clear title, wide roads and underground utilities in a developing corridor.', amenities: ['Water Supply', 'Park', '24x7 Security'], phone: '+91 98450 77007' },
      { ...common, title: '2BHK Family Flat near Marine Drive', location: 'Marine Drive, Kochi', price: 16500000, beds: 2, baths: 2, sqft: 1100, type: 'Flat', availability: 'sale', purpose: 'sale', image: imagesFor('2BHK Family Flat near Marine Drive'), description: 'Bright east-facing flat in a well-managed society with covered parking and a children\'s play area.', amenities: amen.mid, phone: '+91 98300 88008' },
      { ...common, title: '3BHK Rental on Race Course Road', location: 'Race Course Road, Coimbatore', price: 65000, beds: 3, baths: 3, sqft: 1900, type: 'Flat', availability: 'rent', purpose: 'rent', image: imagesFor('3BHK Rental on Race Course Road'), description: 'Semi-furnished three bedroom flat with balcony views, available for a 11-month lease.', amenities: amen.full, phone: '+91 99890 99009' },
      { ...common, title: 'Garden Villa in Gomti Nagar', location: 'Gomti Nagar, Lucknow', price: 34500000, beds: 5, baths: 5, sqft: 3800, type: 'Villa', availability: 'sale', purpose: 'sale', image: imagesFor('Garden Villa in Gomti Nagar'), marketStatus: 'sold', description: 'Recently sold five bedroom villa kept here as a reference listing.', amenities: amen.full, phone: '+91 99890 10010' },
      // User submissions awaiting or past review
      { title: '2BHK Flat in Kakkanad', location: 'Kakkanad, Kochi', price: 11800000, beds: 2, baths: 2, sqft: 1050, type: 'Flat', availability: 'sale', purpose: 'sale', image: imagesFor('2BHK Flat in Kakkanad'), description: 'Owner-listed flat, ground floor with reserved parking, close to the main road.', amenities: amen.basic, phone: '+91 98410 20011', status: 'pending', postedBy: priya._id, expiresAt: new Date(Date.now() + 30 * 86400000) },
      { title: 'Compact Studio in Mansarovar', location: 'Mansarovar, Jaipur', price: 32000, beds: 1, baths: 1, sqft: 480, type: 'Studio', availability: 'rent', purpose: 'rent', image: imagesFor('Compact Studio in Mansarovar'), description: 'Furnished studio, available immediately, bachelors welcome.', amenities: amen.basic, phone: '+91 98860 20012', status: 'pending', postedBy: priya._id, expiresAt: new Date(Date.now() + 30 * 86400000) },
      { title: 'Spacious House in Sector 35', location: 'Sector 35, Chandigarh', price: 14200000, beds: 3, baths: 3, sqft: 2000, type: 'House', availability: 'sale', purpose: 'sale', image: imagesFor('Spacious House in Sector 35'), description: 'Three bedroom independent house near the city lake.', amenities: amen.mid, phone: '+91 98250 20013', status: 'pending', postedBy: priya._id, expiresAt: new Date(Date.now() + 30 * 86400000) },
      { title: 'Plot Near Airport (Unverified)', location: 'Wardha Road, Nagpur', price: 5500000, beds: 0, baths: 0, sqft: 1200, type: 'Plot', availability: 'sale', purpose: 'sale', image: imagesFor('Plot Near Airport (Unverified)'), description: 'Plot near the airport, documents available on request.', amenities: ['Water Supply'], phone: '+91 98860 20014', status: 'rejected', rejectionReason: 'Ownership documents could not be verified.', postedBy: priya._id },
    ]);
    const P = Object.fromEntries(props.map((p, i) => [i, p]));

    // ── Appointments (IST slots from the allowed list) ───────────────────
    const slot = (prop, user, day, time, status, extra = {}) => {
      const startsAt = at(day, time);
      return {
        propertyId: prop._id, userId: user._id, startsAt, endsAt: new Date(startsAt.getTime() + 3600000),
        date: startsAt, time, status, activeReservation: !['cancelled', 'completed'].includes(status),
        propertySnapshot: { title: prop.title, location: prop.location, image: prop.image, phone: prop.phone },
        contactSnapshot: { name: user.name, email: user.email, phone: '+91 98765 43210' },
        meetingPlatform: 'google-meet', ...extra,
      };
    };
    await Appointment.insertMany([
      slot(P[0], priya, '2026-11-10', '10:00', 'confirmed', { meetingLink: 'https://meet.google.com/abc-defg-hij', notes: 'Wants to check the sea view in the evening light.' }),
      slot(P[1], priya, '2026-11-11', '14:00', 'pending', { notes: 'Interested in the garden and school proximity.' }),
      slot(P[4], priya, '2026-11-12', '11:00', 'pending'),
      slot(P[3], priya, '2026-11-13', '09:00', 'confirmed', { meetingPlatform: 'zoom', meetingLink: 'https://zoom.us/j/1234567890' }),
      slot(P[2], priya, '2026-10-28', '15:00', 'completed', { feedback: { rating: 5, comment: 'Smooth visit, very helpful team.' } }),
      slot(P[7], priya, '2026-10-30', '16:00', 'completed', { feedback: { rating: 4, comment: 'Good flat, slightly above budget.' } }),
      slot(P[5], priya, '2026-11-02', '10:00', 'cancelled', { cancelReason: 'Client postponed the move.' }),
    ]);

    // ── Leads / contact messages ─────────────────────────────────────────
    await Form.insertMany([
      { name: 'Tundra', email: 'tundra@example.com', phone: '+91 98111 22334', message: 'I would like to know the maintenance charges for the Malviya Nagar apartment.', status: 'new' },
      { name: 'Lagoon', email: 'lagoon@example.com', phone: '+91 98222 33445', message: 'Do you list properties in Kochi? Looking for a 3BHK flat under 1.2 Cr.', status: 'new' },
      { name: 'Mesa', email: 'mesa@example.com', phone: '+91 98333 44556', message: 'Please share a floor plan and brochure for the Vijay Nagar villa.', status: 'in_progress', adminNote: 'Brochure emailed on 02 Nov, awaiting reply.' },
      { name: 'Fjord', email: 'fjord@example.com', message: 'How can I list my apartment for rent on BuildIQ?', status: 'resolved', adminNote: 'Explained the listing submission flow.' },
    ]);

    // ── Newsletter subscribers ───────────────────────────────────────────
    await News.insertMany([
      { email: 'reader1@example.com', status: 'confirmed', consentVersion: 1, confirmedAt: daysAgo(14), consentSource: 'footer' },
      { email: 'reader2@example.com', status: 'confirmed', consentVersion: 1, confirmedAt: daysAgo(9), consentSource: 'footer' },
      { email: 'reader3@example.com', status: 'confirmed', consentVersion: 1, confirmedAt: daysAgo(4), consentSource: 'home' },
      { email: 'pending.reader@example.com', status: 'pending', consentSource: 'footer' },
      { email: 'former.reader@example.com', status: 'unsubscribed', consentVersion: 1, confirmedAt: daysAgo(40), unsubscribedAt: daysAgo(6), consentSource: 'footer' },
    ]);

    // ── Admin activity log ───────────────────────────────────────────────
    const admin = process.env.ADMIN_EMAIL || 'admin@buildiq.com';
    const log = (action, targetType, target, targetName, ago) => ({ adminEmail: admin, action, targetType, targetId: target?._id, targetName, ipAddress: '127.0.0.1', userAgent: 'seed-script', createdAt: daysAgo(ago), updatedAt: daysAgo(ago) });
    await AdminActivityLog.collection.insertMany([
      log('Created property', 'property', P[0], P[0].title, 20),
      log('Created property', 'property', P[1], P[1].title, 19),
      log('Approved listing', 'property', P[2], P[2].title, 12),
      log('Rejected listing', 'property', P[13], P[13].title, 5),
      log('Confirmed appointment', 'appointment', null, 'Skyline 3BHK Apartment in Malviya Nagar', 2),
      log('Marked property sold', 'property', P[9], P[9].title, 1),
    ]);
    console.log(`Seeded demo users (password Demo@12345), ${props.length} properties, 7 appointments, 4 leads, 5 subscribers, 6 activity entries.`);
  }

  if (await AIModel.exists({})) {
    console.log('AI model catalog already has entries; leaving it as is.');
  } else {
    const { seedDefaultModels } = await import('../controller/aiModelController.js');
    await seedDefaultModels();
    console.log('Seeded default NVIDIA model catalog (inactive until tested and activated in admin).');
  }
} catch (error) {
  console.error('Demo seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
