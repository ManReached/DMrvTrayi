const Repository = require("../database/models/verificationOfficer");
const RolesRepository = require("../database/models/roles");

const { GenerateSignature, Encrypt, Decrypt, generateRandomNumber, addPrefix, removeDuplicateObjects } = require('../utils');
const sendSMS = require('../utils/functions/sms');

class Service {

  async SignIn(userInputs) {

    const { phone, email, password, deviceToken } = userInputs;

    if (phone) {
      const existing = await Repository.findOne({ phone: addPrefix(phone) });
      if (existing) {
        if (!existing.phoneVerification) {
          const otp = await generateRandomNumber(4);
          await sendSMS(phone, otp);
          existing.otp = otp;
          existing.phoneVerification = false;
          existing.save();
          return { status: true, msg: `Please verify your Number. Otp Has Been Sent To ${phone.toString().substring(0, 4)}XXXXX${phone.toString().slice(-2)}, Please verify the OTP` };
        }
        if (!existing.status) return { status: true, msg: 'Your Account is inactive, Please contact Admin to activate your account' };
        const validPassword = await Decrypt(existing.password);
        if (validPassword === password) {
          const roles = await RolesRepository.findOne({ id: existing.roleId });
          existing.userPermissions = roles ? roles.userPermissions : [];
          const token = await GenerateSignature({ email: existing.email, id: existing.id, _id: existing._id, phone: existing.phone, fullName: existing.fullName, role: existing.roleName, userPermissions: existing.userPermissions });
          existing.deviceToken = deviceToken;
          existing.JWT_token = token;
          existing.save();
          return { status: true, msg: 'signIn successfully!', data: { token, data: existing } };
        }
        return { status: false, msg: 'InValid Password!' };
      }
    }

    const existing = await Repository.findOne({ email });
    if (existing) {
      if (!existing.emailVerification) {
        const otp = await generateRandomNumber(4);
        existing.otp = otp;
        existing.emailVerification = false;
        existing.save();
        return { status: true, msg: `Please verify your Email. Otp Has Been Sent To ${email.substring(0, 3)}XXXXX${email.slice(-12)}, Please verify the OTP`, otp };
      }
      if (!existing.status) return { status: true, msg: 'Your Account is inactive, Please contact Admin to activate your account' };
      const validPassword = await Decrypt(existing.password);
      if (validPassword === password) {
        const roles = await RolesRepository.findOne({ id: existing.roleId });
        existing.userPermissions = roles ? roles.userPermissions : [];
        const token = await GenerateSignature({ email: existing.email, id: existing.id, _id: existing._id, phone: existing.phone, fullName: existing.fullName, role: existing.roleName, userPermissions: existing.userPermissions });
        existing.deviceToken = deviceToken;
        existing.JWT_token = token;
        existing.save();
        return { status: true, msg: 'signIn successfully!', data: { token, data: existing } };
      }
      return { status: false, msg: 'InValid Password!' };
    }

    return { status: false, msg: `${phone || email} Not found` };
  }

  async SignInWithOTP(userInputs) {
    const { phone, email } = userInputs;
    if (phone) {
      const existing = await Repository.findOne({ phone: addPrefix(phone) });
      if (existing) {
        if (!existing.status) return { status: true, msg: 'Your Account is inactive, Please contact Admin to activate your account' };
        const roles = await RolesRepository.findOne({ id: existing.roleId });
        existing.userPermissions = roles ? roles.userPermissions : [];
        const otp = await generateRandomNumber(4);
        await sendSMS(phone, otp);
        existing.otp = otp;
        existing.phoneVerification = false;
        existing.save();
        return { status: true, msg: `Otp Has Been Sent To ${phone.toString().substring(0, 4)}XXXXX${phone.toString().slice(-2)}, Please verify OTP` };
      }
    }
    const existing = await Repository.findOne({ email });
    if (existing) {
      if (!existing.status) return { status: true, msg: 'Your Account is inactive, Please contact Admin to activate your account' };
      const roles = await RolesRepository.findOne({ id: existing.roleId });
      existing.userPermissions = roles ? roles.userPermissions : [];
      const otp = await generateRandomNumber(4);
      existing.otp = otp;
      existing.phoneVerification = false;
      existing.save();
      return { status: true, msg: `Otp Has Been Sent To ${email.substring(0, 3)}XXXXX${email.slice(-12)}, Please verify OTP` };
    }
    return { status: false, msg: 'Number/Email Not found' };
  }

  async Create(userInputs, id) {

    if (id) {
      if (userInputs.password) userInputs.password = await Encrypt(userInputs.password);
      if (userInputs.phone) {
        userInputs.phone = addPrefix(userInputs.phone);
        const find = await Repository.find({ id: { $ne: id }, phone: addPrefix(userInputs.phone) });
        if (find.length) return { status: false, msg: 'Mobile number already exist' };
      }
      if (typeof userInputs.photo === 'string') userInputs.photo = {};
      const data = await Repository.findOneAndUpdate({ id }, { $set: userInputs }, { new: true, useFindAndModify: false });
      if (data) return { status: true, msg: 'Updated successfully', data };
      return { status: false, msg: 'Failed to Update' };
    } else {
      const { password, phone } = userInputs;
      if (password) userInputs.password = await Encrypt(password);
      if (typeof userInputs.photo === 'string') userInputs.photo = {};
      const otp = await generateRandomNumber(4);
      userInputs.otp = otp;
      if (phone) userInputs.phone = addPrefix(phone);
      // Ensure roleName/roleId set for VerificationOfficer
      userInputs.roleName = userInputs.roleName || 'VerificationOfficer';
      const existingUser = await Repository.create(userInputs);
      if (existingUser) {
        const roles = await RolesRepository.findOne({ id: existingUser.roleId });
        existingUser.userPermissions = roles ? roles.userPermissions : [];
        return { status: true, msg: 'VerificationOfficer created successfully', data: existingUser };
      }
      return { status: false, msg: 'failed to create VerificationOfficer' };
    }
  }

  async VerifyNumber({ phone, otp, deviceToken }) {
    const existing = await Repository.findOne({ phone: addPrefix(phone), otp });
    if (existing) {
      const token = await GenerateSignature({ email: existing.email, id: existing.id, _id: existing._id, phone: existing.phone, fullName: existing.fullName, role: existing.roleName, userPermissions: existing.userPermissions });
      existing.phoneVerification = true;
      existing.deviceToken = deviceToken;
      existing.JWT_token = token;
      existing.save();
      return { status: true, msg: 'Verified', data: { token, data: existing } };
    }
    return { status: false, msg: 'Invalid OTP!' };
  }

  async VerifyEmail({ email, otp, deviceToken }) {
    const existing = await Repository.findOne({ email, otp });
    if (existing) {
      const token = await GenerateSignature({ email: existing.email, id: existing.id, _id: existing._id, phone: existing.phone, fullName: existing.fullName, role: existing.roleName, userPermissions: existing.userPermissions });
      existing.emailVerification = true;
      existing.deviceToken = deviceToken;
      existing.JWT_token = token;
      existing.save();
      return { status: true, msg: 'Verified', data: { token, data: existing } };
    }
    return { status: false, msg: 'Invalid OTP!' };
  }

  async Update(id, userInputs) {

    if (userInputs.password) {
      userInputs.password = await Encrypt(userInputs.password);
    }
    if (userInputs.phone) {
      userInputs.phone = addPrefix(userInputs.phone);
      const find = await Repository.find({ id: { $ne: id }, phone: addPrefix(userInputs.phone) });
      if (find.length) return { status: false, msg: 'Mobile number already exist' };
    }
    if (typeof userInputs.photo === 'string') {
      userInputs.photo = {}
    }
    const data = await Repository.findOneAndUpdate({ id }, { $set: userInputs }, { new: true, useFindAndModify: false });
    if (data) {
      return { status: true, msg: 'Updated successfully', data };
    }
    return { status: false, msg: 'Failed to Update' };
  }

  async Get(query) {
    const { size = 20, page = 1, search } = query
    const limit = parseInt(size);
    const skip = (page - 1) * size;
    if (size) delete query.size;
    if (page) delete query.page;
    if (search) {
      query['$or'] = [
        {
          fullName: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          email: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          phone: {
            $regex: '91' + search,
            $options: 'i',
          },
        },
        {
          location: {
            $regex: search,
            $options: 'i',
          },
        },
      ];
      delete query.search;
    }
    const count = await Repository.find(query).countDocuments();
    const data = await Repository.find(query).sort({ createdAt: -1 }).limit(limit).skip(skip);
    if (data) {
      const res = search ? removeDuplicateObjects(data, 'id') : data;
      const total = search ? res.length : count;
      return { status: true, msg: 'Featched successfully', data: res, total };
    }
    return { status: false, msg: 'User not found' };
  }

  async HardDelete(query) {
    const data = await Repository.findOneAndDelete(query);
    if (data) return { status: true, msg: 'Deleted successfully', data };
    return { status: false, msg: 'Failed to Delete' };
  }

}

module.exports = Service;
