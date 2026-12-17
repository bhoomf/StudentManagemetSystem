import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true },
  dateOfBirth: { type: Date, required: [true, 'Date of birth is required'] },
  course: { type: String, required: [true, 'Course is required'], trim: true, maxlength: 100 },
  enrollmentDate: { type: Date, required: [true, 'Enrollment date is required'] },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });
studentSchema.index({ email: 1 }, { unique: true });
export default mongoose.model('Student', studentSchema);
