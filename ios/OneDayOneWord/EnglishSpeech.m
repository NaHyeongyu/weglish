#import <AVFoundation/AVFoundation.h>
#import <React/RCTBridgeModule.h>

@interface EnglishSpeech : NSObject <RCTBridgeModule>

@property(nonatomic, strong) AVSpeechSynthesizer *synthesizer;

@end

@implementation EnglishSpeech

RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup
{
  return YES;
}

- (instancetype)init
{
  self = [super init];
  if (self) {
    _synthesizer = [AVSpeechSynthesizer new];
  }

  return self;
}

RCT_REMAP_METHOD(speak,
                 speak:(NSString *)text
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  NSString *trimmedText = [text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];

  if (trimmedText.length == 0) {
    resolve(nil);
    return;
  }

  dispatch_async(dispatch_get_main_queue(), ^{
    [self.synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];

    AVSpeechUtterance *utterance = [[AVSpeechUtterance alloc] initWithString:trimmedText];
    utterance.voice = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-US"];
    utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.9;
    utterance.pitchMultiplier = 1.0;

    [self.synthesizer speakUtterance:utterance];
    resolve(nil);
  });
}

RCT_REMAP_METHOD(stop,
                 stopWithResolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  dispatch_async(dispatch_get_main_queue(), ^{
    [self.synthesizer stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
    resolve(nil);
  });
}

@end
