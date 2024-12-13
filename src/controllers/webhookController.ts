import { Request, Response } from 'express';
import { exec } from 'child_process';

export const pullCode = async (req: Request, res: Response) => {
  const payload: { ref: string } = req.body;

  if (payload.ref === 'refs/heads/main') {
    exec('git pull origin main', { cwd: '/path/to/your/repo' }, (error, stdout, stderr) => {
      if (error) {
        console.error(`exec error: ${error}`);
        return res.status(500).send('Failed to update code');
      }

      // optional
      // exec('pm2 restart all', (err, out, errOut) => {
      //   if (err) {
      //     console.error(`pm2 restart error: ${err}`);
      //   }
      //   res.status(200).send('Code updated and app restarted');
      // });
    });
  } else {
    res.status(200).send('No action taken');
  }
};