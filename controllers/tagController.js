const Tag = require('../models/Tag');

exports.getTags = async (req, res) => {
  try {
    const tags = await Tag.find({ createdBy: req.user._id })
      .sort({ name: 1 });

    res.json({
      success: true,
      data: tags
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.createTag = async (req, res) => {
  try {
    const { name, description, color } = req.body;

    // Check if tag exists
    const existingTag = await Tag.findOne({ 
      name: name.toLowerCase(),
      createdBy: req.user._id
    });

    if (existingTag) {
      return res.status(400).json({
        success: false,
        message: 'Tag with this name already exists'
      });
    }

    const tag = new Tag({
      name: name.toLowerCase(),
      description,
      color: color || '#3B82F6',
      createdBy: req.user._id
    });

    await tag.save();

    res.status(201).json({
      success: true,
      message: 'Tag created successfully',
      data: tag
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateTag = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, color } = req.body;

    const tag = await Tag.findOne({
      _id: id,
      createdBy: req.user._id
    });

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: 'Tag not found'
      });
    }

    if (name) tag.name = name.toLowerCase();
    if (description !== undefined) tag.description = description;
    if (color) tag.color = color;

    await tag.save();

    res.json({
      success: true,
      message: 'Tag updated successfully',
      data: tag
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deleteTag = async (req, res) => {
  try {
    const { id } = req.params;

    const tag = await Tag.findOneAndDelete({
      _id: id,
      createdBy: req.user._id
    });

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: 'Tag not found'
      });
    }

    res.json({
      success: true,
      message: 'Tag deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
