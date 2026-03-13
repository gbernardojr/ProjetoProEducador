import express from 'express';
import cors from 'cors';
import routes from './routes';
import { startRecurrenceJob } from './jobs/recurrenceJob';

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Main Routes
app.use('/api', routes);

// Boot
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  
  // Start the background jobs (task recurrence cloning)
  startRecurrenceJob();
});
