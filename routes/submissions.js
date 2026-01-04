import express from 'express';
import Submission from '../models/Submission.js';
import Assignment from '../models/Assignment.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, authorize('student'), async (req, res) => {
  try {
    const { assignmentId, answer } = req.body;

    if (!assignmentId || !answer) {
      return res.status(400).json({ message: 'Assignment ID and answer are required' });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (assignment.status !== 'Published') {
      return res.status(400).json({ message: 'Only Published assignments can be submitted' });
    }

    if (new Date() > new Date(assignment.dueDate)) {
      return res.status(400).json({ message: 'Submission deadline has passed' });
    }

    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id,
    });

    if (existingSubmission) {
      return res.status(400).json({ message: 'You have already submitted an answer for this assignment' });
    }

    const submission = new Submission({
      assignment: assignmentId,
      student: req.user._id,
      answer,
    });

    await submission.save();
    await submission.populate('student', 'name email');
    await submission.populate('assignment', 'title description dueDate');

    res.status(201).json(submission);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already submitted an answer for this assignment' });
    }
    res.status(500).json({ message: error.message });
  }
});

router.get('/assignment/:assignmentId', authenticate, async (req, res) => {
  try {
    const submission = await Submission.findOne({
      assignment: req.params.assignmentId,
      student: req.user._id,
    })
      .populate('assignment', 'title description dueDate status')
      .populate('student', 'name email');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-submissions', authenticate, authorize('student'), async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate('assignment', 'title description dueDate status')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id/review', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('assignment');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    if (submission.assignment.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    submission.reviewed = true;
    await submission.save();
    await submission.populate('student', 'name email');
    await submission.populate('assignment', 'title');

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

