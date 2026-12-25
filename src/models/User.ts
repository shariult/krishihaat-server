import mongoose from "mongoose";
import bcrypt from "bcrypt";

const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minLength: 6,
    },
    profileImage: String,
    about: String,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      // never send the password
      transform: function (doc, ret: any) {
        delete ret.password;
        return ret;
      },
    },
    // methods are written here so TypeScript knows about them
    methods: {
      comparePassword: async function (candidatePassword: string): Promise<boolean> {
        const user = this as any;
        return await bcrypt.compare(candidatePassword, user.password);
      },
    },
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  let hashedPassword = await bcrypt.hash(this.password, 10);
  this.password = hashedPassword;
});

const User = mongoose.model("User", userSchema);

export default User;
