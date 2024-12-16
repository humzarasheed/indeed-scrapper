import { Request, Response } from 'express';
import { spawn } from 'child_process';
import path from 'path';

export const pullCode = async (req: Request, res: Response) => {
  const payload: { ref: string } = req.body;

  if (payload.ref === 'refs/heads/main') {
    const repoPath = path.join(__dirname, '..', '..');
    const gitPull = spawn('git', ['pull', 'origin', 'main'], { cwd: repoPath });

    gitPull.stdout.on('data', (data) => {
      console.log(`stdout: ${data}`);
    });

    gitPull.stderr.on('data', (data) => {
      console.error(`stderr: ${data}`);
    });

    gitPull.on('close', (code) => {
      if (code === 0) {
        res.status(200).send('Code updated successfully');
      } else {
        res.status(500).send('Failed to update code');
      }
    });
  } else {
    res.status(200).send('No action taken');
  }
};
