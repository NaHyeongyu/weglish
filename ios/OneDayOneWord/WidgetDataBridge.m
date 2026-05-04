#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(WidgetData, NSObject)

RCT_EXTERN_METHOD(update:(NSDictionary *)payload
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
