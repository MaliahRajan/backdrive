import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In a Dockerfile, what does the CMD line do?", right: "Records what to run when a container starts", wrong: ["Runs a command while the image is built", "Copies your files into the image", "Chooses the image to start from"], why: "CMD does nothing during the build." },
    { q: "Which keeps a log after its container has been removed?", right: "Writing it into a volume", wrong: ["Writing it into the container's /app folder", "Printing it from a second Python file inside", "Adding --rm to the run command"], why: "A volume lives outside the container. --rm removes the container." },
    { q: "A program in a container must use one serial adapter. What do you add?", right: "--device with that adapter's name", wrong: ["--privileged, which is the narrowest choice", "COPY of the device in the Dockerfile", "Nothing, since containers see all devices"], why: "--device passes just the one device." },
  ],
  check: [
    { q: "What is a container image?", right: "A packed set of files and a default command that containers start from", wrong: ["A photograph of the robot", "A running program", "A second computer with its own kernel"], why: "The running thing is the container." },
    { q: "You change your code. What must happen before a new container uses it, if the code was copied into the image?", right: "Build the image again", wrong: ["Only save the file", "Restart the computer", "Delete the volume"], why: "COPY took a copy at build time." },
    { q: "How does a container differ from a virtual machine?", right: "It shares the host's kernel instead of running its own", wrong: ["It contains a whole pretend computer", "It cannot use any files", "It can only run Python"], why: "That is why containers are small and start quickly." },
  ],
} satisfies LessonQuiz;
