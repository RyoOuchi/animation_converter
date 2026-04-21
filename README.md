# Frontend 1.18.1 Helper Generator

This folder contains a browser-only tool for turning:

- a Blockbench model Java file
- and a post-1.19 animation Java file

into a copy-pasteable Java helper for Minecraft Forge 1.18.1.

## Run It

Open [index.html](/Users/ryoouchi/Dev/MinecraftModding/AnimationTest/frontend/index.html) directly in a browser.

## What The Tool Generates

The generated Java file is a standalone helper class that includes APIs such as:

- `captureBasePose(model)`
- `resetPose(model)`
- `setupAnimations(model, limbSwing, limbSwingAmount, ageInTicks)`
- `setupAnimations(model, ageInTicks)`
- `setupAnimations(model, ageInTicks, String... animationNames)`
- `applyAnimation(model, animationName, limbSwing, limbSwingAmount, ageInTicks)`
- `applyAnimation(model, animationName, ageInTicks)`
- `animationNames()`
- one `setupXxx(...)` and `animateXxx(...)` pair per detected animation
- movement-aware `setupMovementXxx(...)` and `animateMovementXxx(...)` helpers for looping locomotion animations like walk/run/swim

It uses reflected `ModelPart` access so you can call it from the model class without manually exposing private fields.

## Intended Usage

Upload:

- your model class like `k.java`
- your animation class like `kAnimation.java`

Then generate the helper and call it from `setupAnim`, for example:

```java
@Override
public void setupAnim(Entity entity, float limbSwing, float limbSwingAmount, float ageInTicks, float netHeadYaw, float headPitch) {
    KAnimationHelper118.setupAnimations(this, limbSwing, limbSwingAmount, ageInTicks);
}
```

## Notes

- scale animation is surfaced through a `BoneScaleConsumer` callback because 1.18.1 `ModelPart` does not expose built-in scale state like newer versions do
- looping locomotion-style animations are detected by name and get movement-aware helpers so walk cycles track `limbSwing` / `limbSwingAmount` instead of blindly looping on `ageInTicks`
- the parser is intentionally shaped around Blockbench / Mojang-mapped export patterns rather than arbitrary Java source
