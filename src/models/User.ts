import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['ADMIN', 'USER'],
    default: 'USER',
  },
  password: {
    type: String,
    // only required for admin, we can enforce in logic rather than DB level constraint to avoid complexity if users don't have passwords
    default: null,
  },
  bankId: {
    type: String,
    default: null,
  },
  bankAccountNo: {
    type: String,
    default: null,
  },
  bankAccountName: {
    type: String,
    default: null,
  }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
