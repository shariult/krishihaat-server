import Joi from "joi";

const userJoiSchema = Joi.object({
  fullName: Joi.string().required(),
  username: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  profileImage: Joi.string(),
  about: Joi.string(),
}).required();

const signInJoiSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
}).required();

export default { userJoiSchema, signInJoiSchema };
