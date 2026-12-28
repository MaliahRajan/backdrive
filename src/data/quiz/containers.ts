import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A container writes a file inside itself. A second container is then started from the same image. What does it see?", right: "No such file, because the file is in the first container's own layer", wrong: ["The file, because both share every layer", "The file, but it cannot be read", "An error: an image can only be run once"], why: "Containers share the unchanging image, and each has its own writable layer." },
    { q: "Which Dockerfile instruction runs a command while the image is being built?", right: "RUN", wrong: ["CMD", "COPY", "FROM"], why: "CMD only records what to run when a container starts." },
    { q: "Which keeps a log after its container has been removed?", right: "Writing it into a volume", wrong: ["Writing it into the container's /app folder", "Printing it from a second Python file inside", "Adding --rm to the run command"], why: "A volume lives outside the container. --rm removes the container." },
    { q: "A program in a container must use one serial adapter. What do you add?", right: "--device with that adapter's name", wrong: ["--privileged, which is the narrowest choice", "COPY of the device in the Dockerfile", "Nothing, since containers see all devices"], why: "--device passes just the one device." },
  ],
  check: [
    { q: "What is a container image?", right: "A packed set of files and a default command that containers start from", wrong: ["A photograph of the robot", "A running program", "A second computer with its own kernel"], why: "The running thing is the container." },
    { q: "You change your code. What must happen before a new container uses it, if the code was copied into the image?", right: "Build the image again", wrong: ["Only save the file", "Restart the computer", "Delete the volume"], why: "COPY took a copy at build time." },
    { q: "How does a container differ from a virtual machine?", right: "It shares the host's kernel instead of running its own", wrong: ["It contains a whole pretend computer", "It cannot use any files", "It can only run Python"], why: "That is why containers are small and start quickly." },
  ],
} satisfies LessonQuiz;
