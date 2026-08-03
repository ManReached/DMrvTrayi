const Repository = require("../database/models/product");
const ProductVariant = require("../database/models/productVariant");
const {
  removeDuplicateObjects,
  ValidateDuplicateExistence,
} = require("../utils");
class Service {
  async Create(userInputs, id, session = null) {
    const options = session ? { session } : {};
    if (id) {
      const exist = await ValidateDuplicateExistence(Repository, id, {
        name: userInputs.name,
        code: userInputs.code,
      },{
        brandId:userInputs.brandId,
        categoryId: userInputs.categoryId,
        subCategoryId : userInputs.subCategoryId
      });

      if (exist) {
        return {
          status: false,
          msg:
            exist.name === userInputs.name
              ? "Product name already exists within the selected Brand and Sub Category."
              : "Product code already exists within the selected Brand and Sub Category.",
        };
      }
      const data = await Repository.findOneAndUpdate(
        { id },
        { $set: userInputs },
        { new: true, useFindAndModify: false, session },
      );
      if (data) {
        return { status: true, msg: "Updated successfully", data };
      } else {
        return { status: false, msg: "Failed to Update" };
      }
    } else {
      const exist = await ValidateDuplicateExistence(Repository, null,
        {
          name: userInputs.name,
        code: userInputs.code,
        },
        {
        brandId:userInputs.brandId,
        categoryId: userInputs.categoryId,
        subCategoryId : userInputs.subCategoryId
      }
      );

      if (exist) {
        return {
          status: false,
          msg:
            exist.name === userInputs.name
              ? "Product name already exists within the selected Brand and Sub Category."
              : "Product code already exists within the selected Brand and Sub Category.",
        };
      }
      const data = await Repository.create([userInputs], options);
      if (data) {
        return { status: true, msg: "Added successfully", data: data[0] };
      } else {
        return { status: false, msg: "Failed to add" };
      }
    }
  }

  async HardDelete(id) {
    const count = await ProductVariant.countDocuments({
      categoryId: id,
    });

    if (count > 0) {
      return {
        status: false,
        msg: "Cannot delete Product. Product Variants exist.",
      };
    }

    const data = await Repository.findOneAndDelete({ id });
    if (data) {
      return { status: true, msg: "Deleted successfully", data };
    } else {
      return { status: false, msg: "Failed to delete" };
    }
  }

  async Get(query) {
    const { size = 20, page = 1, search } = query;
    const limit = parseInt(size);
    const skip = (page - 1) * size;
    if (size) delete query.size;
    if (page) delete query.page;
    if (search) {
      query["$or"] = [
        {
          name: {
            $regex: search,
            $options: "i",
          },
        },
        {
          code: {
            $regex: search,
            $options: "i",
          },
        },
      ];
      delete query.search;
    }
    const count = await Repository.find(query).countDocuments();
    const data = await Repository.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
    if (data) {
      const res = search ? removeDuplicateObjects(data, "id") : data;
      const total = search ? res.length : count;
      return { status: true, msg: "Featched successfully", data: res, total };
    } else {
      return { status: false, msg: "Failed to fetch" };
    }
  }
}

module.exports = Service;
