// Main configurable limits; all audio is mono, 16 kHz.
export const CONFIG = Object.freeze({sampleRate:16000,maxSeconds:5,maxComponents:1024,windows:[128,256,512,1024,2048,4096],defaultWindow:512,stftOverlap:.75,gaussianSigma:.4,spectrogramMax:1,normalizationPeak:.9,sawtoothLowHz:160,sawtoothHighHz:3200,sawtoothPeriodSeconds:1});
