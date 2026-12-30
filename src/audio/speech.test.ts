import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { afterEach, expect, it, vi } from "vitest";
import { speak, speakCheer, stopSpeech } from "./speech";

vi.mock("@capacitor-community/text-to-speech", () => ({
  TextToSpeech: { speak: vi.fn().mockResolvedValue(undefined), stop: vi.fn().mockResolvedValue(undefined) },
}));

afterEach(() => {
  stopSpeech();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("stops a recorded clue on mute without reading it twice", async () => {
  let interrupt: () => void;
  const play = vi.fn(() => new Promise<void>((_, reject) => {
    interrupt = () => reject(new Error("Interrupted"));
  }));
  const pause = vi.fn(() => interrupt());
  const audio = vi.fn(function () { return { play, pause }; });
  vi.stubGlobal("Audio", audio);
  speak("cat", "en");
  expect(audio).toHaveBeenCalledWith("assets/voice/cat.wav");
  expect(play).toHaveBeenCalledOnce();
  stopSpeech();
  await Promise.resolve();
  expect(pause).toHaveBeenCalledOnce();
  expect(TextToSpeech.speak).not.toHaveBeenCalled();
});

it("uses the device voice when a recorded cheer cannot play", async () => {
  const play = vi.fn().mockRejectedValue(new Error("Unavailable"));
  vi.stubGlobal("Audio", class {
    play = play;
    pause = vi.fn();
  });
  speakCheer();
  expect(play).toHaveBeenCalledOnce();
  await vi.waitFor(() => expect(TextToSpeech.speak).toHaveBeenCalledWith(
    expect.objectContaining({ lang: "en-GB", text: expect.any(String) }),
  ));
});

it.each([["fr", "chat", "fr-FR"], ["es", "gato", "es-ES"]] as const)(
  "keeps %s clues on the device voice",
  (language, text, lang) => {
    speak(text, language);
    expect(TextToSpeech.speak).toHaveBeenCalledWith({ text, lang, rate: 0.85, pitch: 0.8 });
  },
);
