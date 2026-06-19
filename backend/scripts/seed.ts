import * as dns from 'dns';
import * as mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { resolveMongoUri } from '../src/config/configuration';

dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

dotenv.config({ path: path.join(__dirname, '../.env') });

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    phone: { type: String, default: null },
    phoneVerified: { type: Boolean, default: false },
    password: String,
    role: { type: String, default: 'customer' },
    avatar: { type: String, default: null },
  },
  { timestamps: true },
);

const CategorySchema = new mongoose.Schema(
  {
    name: String,
    slug: String,
    icon: String,
    isActive: { type: Boolean, default: true },
    sortOrder: Number,
  },
  { timestamps: true },
);

const User = mongoose.model('User', UserSchema);
const Category = mongoose.model('Category', CategorySchema);

const ProviderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    businessName: String,
    bio: String,
    experienceYears: Number,
    city: String,
    serviceAreas: [String],
    whatsapp: String,
    phone: String,
    portfolioImages: [String],
    status: { type: String, default: 'pending' },
    rejectionReason: { type: String, default: null },
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const Provider = mongoose.model('Provider', ProviderSchema);

const ReviewSchema = new mongoose.Schema(
  {
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: Number,
    comment: String,
    status: { type: String, default: 'published' },
  },
  { timestamps: true },
);

const Review = mongoose.model('Review', ReviewSchema);

const categories = [
  { name: 'Electrician', slug: 'electrician', icon: '⚡', sortOrder: 1 },
  { name: 'Plumber', slug: 'plumber', icon: '🔧', sortOrder: 2 },
  { name: 'Mechanic', slug: 'mechanic', icon: '🚗', sortOrder: 3 },
  { name: 'AC Technician', slug: 'ac-technician', icon: '❄️', sortOrder: 4 },
  { name: 'Carpenter', slug: 'carpenter', icon: '🪚', sortOrder: 5 },
  { name: 'Painter', slug: 'painter', icon: '🎨', sortOrder: 6 },
  { name: 'Cleaner', slug: 'cleaner', icon: '🧹', sortOrder: 7 },
];

const dummyProviders = [
  {
    user: {
      name: 'Ahmed Khan',
      email: 'ahmed.electric@sargodha.demo',
      phone: '923001112233',
      password: 'Provider123!',
      role: 'provider',
    },
    provider: {
      categorySlug: 'electrician',
      businessName: 'Ahmed Electrical Services',
      bio: 'Licensed electrician serving Satellite Town and Sargodha. Home wiring, fault repair, and new installations.',
      experienceYears: 8,
      city: 'Sargodha',
      serviceAreas: ['Satellite Town', 'Sargodha'],
      whatsapp: '923001112233',
      phone: '03001112233',
      status: 'approved',
    },
  },
  {
    user: {
      name: 'Hassan Ali',
      email: 'hassan.plumber@sargodha.demo',
      phone: '923004445566',
      password: 'Provider123!',
      role: 'provider',
    },
    provider: {
      categorySlug: 'plumber',
      businessName: 'Hassan Plumbing Works',
      bio: 'Expert plumber for leaks, pipe fitting, bathroom repairs in Satellite Town Sargodha.',
      experienceYears: 6,
      city: 'Sargodha',
      serviceAreas: ['Satellite Town', 'Sargodha'],
      whatsapp: '923004445566',
      phone: '03004445566',
      status: 'approved',
    },
  },
];

const dummyReviewsByProviderEmail: Record<
  string,
  Array<{ customer: { name: string; email: string }; rating: number; comment: string }>
> = {
  'ahmed.electric@sargodha.demo': [
    { customer: { name: 'Usman Tariq', email: 'usman.review@demo.com' }, rating: 5, comment: 'Satellite Town mein bilkul time par aaye. Wiring issue same day fix ho gaya.' },
    { customer: { name: 'Fatima Bibi', email: 'fatima.review@demo.com' }, rating: 5, comment: 'Bohat acha kaam kiya. Meter board saaf aur safe install kiya.' },
    { customer: { name: 'Bilal Hussain', email: 'bilal.review@demo.com' }, rating: 5, comment: 'Professional electrician. Highly recommend for Sargodha area.' },
    { customer: { name: 'Kamran Shah', email: 'kamran.review@demo.com' }, rating: 5, comment: 'Fan aur lights ki wiring perfect. Reasonable price bhi.' },
    { customer: { name: 'Ayesha Malik', email: 'ayesha.review@demo.com' }, rating: 5, comment: 'Ghar ki purani wiring upgrade karwai, bohat khush hoon.' },
    { customer: { name: 'Imran Butt', email: 'imran.review@demo.com' }, rating: 4, comment: 'Kaam acha tha, thora wait karna para schedule ki wajah se.' },
    { customer: { name: 'Sana Riaz', email: 'sana.review@demo.com' }, rating: 5, comment: 'Short circuit fix kiya, ab koi issue nahi. Shukriya Ahmed bhai!' },
    { customer: { name: 'Naveed Akram', email: 'naveed.review@demo.com' }, rating: 4, comment: 'Solar inverter connection theek kiya. Satisfied with service.' },
    { customer: { name: 'Hina Zahid', email: 'hina.review@demo.com' }, rating: 5, comment: 'Kitchen mein new points lagwaye, neat kaam hai.' },
    { customer: { name: 'Tariq Mehmood', email: 'tariq.review@demo.com' }, rating: 5, comment: 'Emergency call par raat ko bhi aaye. Bohat reliable.' },
    { customer: { name: 'Rabia Khan', email: 'rabia.review@demo.com' }, rating: 4, comment: 'Overall good experience. Thori der lagi lekin kaam solid hai.' },
    { customer: { name: 'Waqas Ali', email: 'waqas.review@demo.com' }, rating: 5, comment: 'UPS wiring set ki, ab light jati hi nahi. Great job!' },
    { customer: { name: 'Zainab Noor', email: 'zainab.review@demo.com' }, rating: 4, comment: 'Polite aur skilled. Satellite Town ke liye best electrician.' },
    { customer: { name: 'Asad Javed', email: 'asad.review@demo.com' }, rating: 3, comment: 'Theek kaam hai, lekin material khud lanay ka kehna para.' },
  ],
  'hassan.plumber@sargodha.demo': [
    { customer: { name: 'Maryam Siddiqui', email: 'maryam.review@demo.com' }, rating: 5, comment: 'Bathroom leak fix kiya, ab bilkul dry hai. Bohat shukriya!' },
    { customer: { name: 'Faisal Iqbal', email: 'faisal.review@demo.com' }, rating: 4, comment: 'Pipe change ka kaam acha hua. Thora costly para material.' },
    { customer: { name: 'Sadia Noor', email: 'sadia.review@demo.com' }, rating: 5, comment: 'Satellite Town mein sub se acha plumber. Fast response.' },
    { customer: { name: 'Arslan Haider', email: 'arslan.review@demo.com' }, rating: 4, comment: 'Water motor connection theek kiya. Ab pressure bhi theek hai.' },
    { customer: { name: 'Nadia Pervez', email: 'nadia.review@demo.com' }, rating: 5, comment: 'Kitchen sink blockage clear ki, neat aur clean kaam.' },
    { customer: { name: 'Shahid Anwar', email: 'shahid.review@demo.com' }, rating: 4, comment: 'Kaam satisfactory hai. Dobara bulaoonga zaroor.' },
    { customer: { name: 'Huma Sheikh', email: 'huma.review@demo.com' }, rating: 5, comment: 'Commode fitting new install ki, professional behavior.' },
    { customer: { name: 'Javed Akhtar', email: 'javed.review@demo.com' }, rating: 4, comment: 'Geyser pipe leak repair ho gaya. Acha experience raha.' },
    { customer: { name: 'Rubina Kousar', email: 'rubina.review@demo.com' }, rating: 4, comment: 'Washroom tiles ke sath pipe fitting bhi theek ki. Recommended.' },
  ],
};

async function recalculateProviderStats(providerId: mongoose.Types.ObjectId) {
  const stats = await Review.aggregate([
    {
      $match: {
        providerId,
        status: 'published',
      },
    },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats[0]?.avgRating ?? 0;
  const reviewCount = stats[0]?.reviewCount ?? 0;

  await Provider.updateOne(
    { _id: providerId },
    {
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount,
    },
  );
}

async function seedDummyReviews() {
  for (const [providerEmail, reviews] of Object.entries(dummyReviewsByProviderEmail)) {
    const providerUser = await User.findOne({ email: providerEmail });
    if (!providerUser) {
      console.warn(`Provider user not found for reviews: ${providerEmail}`);
      continue;
    }

    const provider = await Provider.findOne({ userId: providerUser._id });
    if (!provider) {
      console.warn(`Provider profile not found: ${providerEmail}`);
      continue;
    }

    for (const review of reviews) {
      let customer = await User.findOne({ email: review.customer.email });
      if (!customer) {
        const hashed = await bcrypt.hash('Customer123!', 12);
        customer = await User.create({
          name: review.customer.name,
          email: review.customer.email,
          password: hashed,
          role: 'customer',
        });
      }

      await Review.updateOne(
        { providerId: provider._id, userId: customer._id },
        {
          $set: {
            providerId: provider._id,
            userId: customer._id,
            rating: review.rating,
            comment: review.comment,
            status: 'published',
          },
        },
        { upsert: true },
      );
    }

    await recalculateProviderStats(provider._id);
    const updated = await Provider.findById(provider._id);
    console.log(
      `Seeded ${reviews.length} reviews for ${provider.businessName} — avg ${updated?.avgRating}, count ${updated?.reviewCount}`,
    );
  }
}

async function seedDummyProviders() {
  for (const entry of dummyProviders) {
    const category = await Category.findOne({ slug: entry.provider.categorySlug });
    if (!category) {
      console.warn(`Category not found: ${entry.provider.categorySlug}`);
      continue;
    }

    let user = await User.findOne({ email: entry.user.email });
    if (!user) {
      const hashed = await bcrypt.hash(entry.user.password, 12);
      user = await User.create({
        name: entry.user.name,
        email: entry.user.email,
        phone: entry.user.phone,
        phoneVerified: true,
        password: hashed,
        role: entry.user.role,
      });
      console.log(`Created provider user: ${entry.user.email}`);
    } else {
      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            role: 'provider',
            name: entry.user.name,
            phone: entry.user.phone,
            phoneVerified: true,
          },
        },
      );
      console.log(`Provider user exists: ${entry.user.email}`);
    }

    const { categorySlug, ...providerData } = entry.provider;

    await Provider.updateOne(
      { userId: user._id },
      {
        $set: {
          ...providerData,
          categoryId: category._id,
          userId: user._id,
          rejectionReason: null,
          portfolioImages: [],
        },
      },
      { upsert: true },
    );
    console.log(`Seeded approved provider: ${entry.provider.businessName}`);
  }
}

async function seed() {
  const uri = resolveMongoUri(process.env.MONGODB_URI ?? '');
  if (!uri) {
    throw new Error('MONGODB_URI not set');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  for (const cat of categories) {
    await Category.updateOne({ slug: cat.slug }, { $set: cat }, { upsert: true });
  }
  console.log(`Seeded ${categories.length} categories`);

  const adminEmail = 'admin@servicesquad.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashed = await bcrypt.hash('Admin123!', 12);
    await User.create({
      name: 'Admin',
      email: adminEmail,
      password: hashed,
      role: 'admin',
    });
    console.log('Created admin: admin@servicesquad.com / Admin123!');
  } else {
    console.log('Admin user already exists');
  }

  await seedDummyProviders();
  await seedDummyReviews();

  await mongoose.disconnect();
  console.log('Done');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
