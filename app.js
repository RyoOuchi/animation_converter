const SAMPLE_MODEL_JAVA = `// Made with Blockbench 5.1.3
// Exported for Minecraft version 1.17 or later with Mojang mappings
// Paste this class into your mod and generate all required imports

public class k<T extends Entity> extends EntityModel<T> {
\tpublic static final ModelLayerLocation LAYER_LOCATION = new ModelLayerLocation(new ResourceLocation("modid", "k"), "main");
\tprivate final ModelPart bone;

\tpublic k(ModelPart root) {
\t\tthis.bone = root.getChild("bone");
\t}

\tpublic static LayerDefinition createBodyLayer() {
\t\tMeshDefinition meshdefinition = new MeshDefinition();
\t\tPartDefinition partdefinition = meshdefinition.getRoot();

\t\tPartDefinition bone = partdefinition.addOrReplaceChild("bone", CubeListBuilder.create().texOffs(-8, -8).addBox(-1.0F, -2.0F, -5.0F, 2.0F, 2.0F, 10.0F, new CubeDeformation(0.0F)), PartPose.offset(0.0F, 24.0F, 0.0F));

\t\treturn LayerDefinition.create(meshdefinition, 16, 16);
\t}

\t@Override
\tpublic void setupAnim(Entity entity, float limbSwing, float limbSwingAmount, float ageInTicks, float netHeadYaw, float headPitch) {

\t}

\t@Override
\tpublic void renderToBuffer(PoseStack poseStack, VertexConsumer vertexConsumer, int packedLight, int packedOverlay, float red, float green, float blue, float alpha) {
\t\tbone.render(poseStack, vertexConsumer, packedLight, packedOverlay, red, green, blue, alpha);
\t}
}`;

const SAMPLE_ANIMATION_JAVA = `// Save this class in your mod and generate all required imports

/**
 * Made with Blockbench 5.1.3
 * Exported for Minecraft version 1.19 or later with Mojang mappings
 * @author Author
 */
public class kAnimation {
\tpublic static final AnimationDefinition animation_test = AnimationDefinition.Builder.withLength(1.0F)
\t\t.addAnimation("bone", new AnimationChannel(AnimationChannel.Targets.ROTATION,
\t\t\tnew Keyframe(0.0F, KeyframeAnimations.degreeVec(0.0F, 0.0F, 0.0F), AnimationChannel.Interpolations.LINEAR),
\t\t\tnew Keyframe(1.0F, KeyframeAnimations.degreeVec(-177.5F, 0.0F, 0.0F), AnimationChannel.Interpolations.LINEAR)
\t\t))
\t\t.build();
}`;

const MOVEMENT_ANIMATION_TOKENS = new Set([
    "walk",
    "walking",
    "run",
    "running",
    "jog",
    "jogging",
    "sprint",
    "sprinting",
    "swim",
    "swimming",
    "fly",
    "flying",
    "crawl",
    "crawling",
    "climb",
    "climbing",
    "march",
    "marching",
    "strut",
    "strutting",
    "prowl",
    "prowling",
    "scuttle",
    "scuttling",
    "skitter",
    "skittering",
    "hop",
    "hopping",
    "bounce",
    "bouncing"
]);

const state = {
    modelJavaFileName: "k.java",
    animationJavaFileName: "model.java",
    userEditedPackageName: false,
    userEditedHelperClassName: false,
    generatedJava: "",
    generatedFileName: "",
    usageSnippet: "",
    lastWarnings: [],
    lastModelDefinition: null,
    lastAnimationLibrary: null
};

const elements = {
    modelJavaFileInput: document.getElementById("modelJavaFileInput"),
    modelJavaDropzone: document.getElementById("modelJavaDropzone"),
    modelJavaInput: document.getElementById("modelJavaInput"),
    modelJavaFileMeta: document.getElementById("modelJavaFileMeta"),
    animationJavaFileInput: document.getElementById("animationJavaFileInput"),
    animationJavaDropzone: document.getElementById("animationJavaDropzone"),
    animationJavaInput: document.getElementById("animationJavaInput"),
    animationJavaFileMeta: document.getElementById("animationJavaFileMeta"),
    loadSampleButton: document.getElementById("loadSampleButton"),
    packageNameInput: document.getElementById("packageNameInput"),
    helperClassNameInput: document.getElementById("helperClassNameInput"),
    generateButton: document.getElementById("generateButton"),
    downloadButton: document.getElementById("downloadButton"),
    copyButton: document.getElementById("copyButton"),
    statusPill: document.getElementById("statusPill"),
    modelSummaryLabel: document.getElementById("modelSummaryLabel"),
    modelList: document.getElementById("modelList"),
    animationSummaryLabel: document.getElementById("animationSummaryLabel"),
    animationList: document.getElementById("animationList"),
    apiSummaryLabel: document.getElementById("apiSummaryLabel"),
    apiList: document.getElementById("apiList"),
    warningSummaryLabel: document.getElementById("warningSummaryLabel"),
    warningList: document.getElementById("warningList"),
    usageOutput: document.getElementById("usageOutput"),
    errorBanner: document.getElementById("errorBanner"),
    javaOutput: document.getElementById("javaOutput")
};

bootstrap();

function bootstrap() {
    wireFileInput(elements.modelJavaFileInput, elements.modelJavaDropzone, handleModelJavaFile);
    wireFileInput(elements.animationJavaFileInput, elements.animationJavaDropzone, handleAnimationJavaFile);

    elements.loadSampleButton.addEventListener("click", loadSampleData);
    elements.generateButton.addEventListener("click", generateHelperJava);
    elements.downloadButton.addEventListener("click", downloadJava);
    elements.copyButton.addEventListener("click", copyJavaToClipboard);
    elements.packageNameInput.addEventListener("input", () => {
        state.userEditedPackageName = true;
    });
    elements.helperClassNameInput.addEventListener("input", () => {
        state.userEditedHelperClassName = true;
    });

    renderModelSummary(null);
    renderAnimationSummary(null);
    renderApiSummary([]);
    renderWarnings([]);
    elements.usageOutput.textContent = "// A usage snippet will appear here after generation.";
    setStatus("Waiting for model and animation Java.", false);
}

function wireFileInput(inputElement, dropzoneElement, fileHandler) {
    dropzoneElement.addEventListener("click", () => inputElement.click());
    inputElement.addEventListener("change", async () => {
        if (inputElement.files && inputElement.files[0]) {
            await fileHandler(inputElement.files[0]);
        }
    });

    ["dragenter", "dragover"].forEach((eventName) => {
        dropzoneElement.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropzoneElement.classList.add("is-dragover");
        });
    });

    ["dragleave", "drop"].forEach((eventName) => {
        dropzoneElement.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropzoneElement.classList.remove("is-dragover");
        });
    });

    dropzoneElement.addEventListener("drop", async (event) => {
        const file = event.dataTransfer?.files?.[0];
        if (file) {
            await fileHandler(file);
        }
    });
}

async function handleModelJavaFile(file) {
    state.modelJavaFileName = file.name;
    elements.modelJavaInput.value = await file.text();
    elements.modelJavaFileMeta.textContent = `${file.name} • ${formatBytes(file.size)}`;
    populateDerivedNames();
}

async function handleAnimationJavaFile(file) {
    state.animationJavaFileName = file.name;
    elements.animationJavaInput.value = await file.text();
    elements.animationJavaFileMeta.textContent = `${file.name} • ${formatBytes(file.size)}`;
    populateDerivedNames();
}

function loadSampleData() {
    state.modelJavaFileName = "k.java";
    state.animationJavaFileName = "model.java";
    state.userEditedPackageName = false;
    state.userEditedHelperClassName = false;
    elements.modelJavaInput.value = SAMPLE_MODEL_JAVA;
    elements.animationJavaInput.value = SAMPLE_ANIMATION_JAVA;
    elements.modelJavaFileMeta.textContent = "Loaded bundled sample model class.";
    elements.animationJavaFileMeta.textContent = "Loaded bundled sample animation class.";
    populateDerivedNames();
    generateHelperJava();
}

function populateDerivedNames() {
    const fallbackBaseName = stripJavaExtension(state.modelJavaFileName || "GeneratedModel");
    if (!state.userEditedHelperClassName) {
        elements.helperClassNameInput.value = `${toClassName(fallbackBaseName)}AnimationHelper118`;
    }
}

function generateHelperJava() {
    clearError();

    try {
        const modelText = elements.modelJavaInput.value.trim();
        const animationText = elements.animationJavaInput.value.trim();

        if (!modelText) {
            throw new Error("Upload or paste the model Java file first.");
        }
        if (!animationText) {
            throw new Error("Upload or paste the animation Java file first.");
        }

        const modelDefinition = parseModelJava(modelText, state.modelJavaFileName || "Model.java");
        const animationLibrary = parseAnimationJava(animationText, state.animationJavaFileName || "Animation.java");
        const warnings = [...modelDefinition.warnings, ...animationLibrary.warnings];

        if (!state.userEditedPackageName && !elements.packageNameInput.value.trim() && modelDefinition.packageName) {
            elements.packageNameInput.value = modelDefinition.packageName;
        }
        if (!state.userEditedHelperClassName) {
            elements.helperClassNameInput.value = `${toClassName(modelDefinition.className)}AnimationHelper118`;
        }

        warnings.push(...buildCrossValidationWarnings(modelDefinition, animationLibrary, elements.packageNameInput.value.trim()));

        const helperOptions = {
            packageName: elements.packageNameInput.value.trim(),
            helperClassName: elements.helperClassNameInput.value.trim() || `${toClassName(modelDefinition.className)}AnimationHelper118`
        };
        const generatedJava = generateAnimationHelper(modelDefinition, animationLibrary, warnings, helperOptions);
        const usageSnippet = generateUsageSnippet(modelDefinition, animationLibrary, helperOptions.helperClassName);
        const apiNames = buildApiNames(animationLibrary);

        state.generatedJava = generatedJava;
        state.generatedFileName = `${helperOptions.helperClassName}.java`;
        state.usageSnippet = usageSnippet;
        state.lastWarnings = warnings;
        state.lastModelDefinition = modelDefinition;
        state.lastAnimationLibrary = animationLibrary;

        elements.javaOutput.textContent = generatedJava;
        elements.usageOutput.textContent = usageSnippet;
        elements.downloadButton.disabled = false;
        elements.copyButton.disabled = false;

        renderModelSummary(modelDefinition);
        renderAnimationSummary(animationLibrary);
        renderApiSummary(apiNames);
        renderWarnings(warnings);
        setStatus(`Generated ${state.generatedFileName}`, false);
    } catch (error) {
        state.generatedJava = "";
        state.generatedFileName = "";
        state.usageSnippet = "";
        elements.downloadButton.disabled = true;
        elements.copyButton.disabled = true;
        elements.javaOutput.textContent = "// Fix the Java source or settings, then generate again.";
        elements.usageOutput.textContent = "// Fix the Java source or settings, then generate again.";
        showError(error.message || String(error));
        setStatus("Generation failed. See the message below.", true);
    }
}

function downloadJava() {
    if (!state.generatedJava) {
        return;
    }

    const blob = new Blob([state.generatedJava], {type: "text/x-java-source"});
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = state.generatedFileName || "GeneratedAnimationHelper118.java";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(anchor.href);
}

async function copyJavaToClipboard() {
    if (!state.generatedJava) {
        return;
    }

    try {
        await navigator.clipboard.writeText(state.generatedJava);
        setStatus("Java copied to clipboard.", false);
    } catch (error) {
        showError("Clipboard access failed. You can still download the Java file.");
    }
}

function parseModelJava(rawText, fileName) {
    const warnings = [];
    const packageName = parsePackageName(rawText);
    const classMatch = rawText.match(/\bpublic\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
    if (!classMatch) {
        throw new Error(`Could not find a public model class in ${fileName}.`);
    }

    const className = classMatch[1];
    const fieldMatches = [...rawText.matchAll(/\b(?:private|protected|public)\s+(?:static\s+)?(?:final\s+)?ModelPart\s+([A-Za-z_][A-Za-z0-9_]*)\s*;/g)];
    if (fieldMatches.length === 0) {
        throw new Error(`Could not find any ModelPart fields in ${fileName}.`);
    }

    const fields = fieldMatches.map((match) => match[1]);
    const fieldSet = new Set(fields);
    const boneToFieldMap = new Map();
    const fieldToBoneMap = new Map();

    for (const match of rawText.matchAll(/this\.([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([^;]+);/g)) {
        const fieldName = match[1];
        if (!fieldSet.has(fieldName)) {
            continue;
        }
        const getChildMatches = [...match[2].matchAll(/getChild\("([^"]+)"\)/g)];
        const bonePath = getChildMatches.map((childMatch) => childMatch[1]);
        const resolvedBoneName = bonePath.length > 0 ? bonePath[bonePath.length - 1] : fieldName;
        if (!boneToFieldMap.has(resolvedBoneName)) {
            boneToFieldMap.set(resolvedBoneName, fieldName);
        } else if (boneToFieldMap.get(resolvedBoneName) !== fieldName) {
            warnings.push(`Bone '${resolvedBoneName}' maps to multiple ModelPart fields. The helper keeps '${boneToFieldMap.get(resolvedBoneName)}'.`);
        }
        fieldToBoneMap.set(fieldName, resolvedBoneName);
    }

    fields.forEach((fieldName) => {
        if (!fieldToBoneMap.has(fieldName)) {
            fieldToBoneMap.set(fieldName, fieldName);
            if (!boneToFieldMap.has(fieldName)) {
                boneToFieldMap.set(fieldName, fieldName);
            }
            warnings.push(`ModelPart field '${fieldName}' did not have a constructor getChild mapping, so the helper assumes the bone name is also '${fieldName}'.`);
        }
    });

    return {
        sourceName: fileName,
        packageName,
        className,
        fields,
        boneToFieldMap: Object.fromEntries(boneToFieldMap.entries()),
        fieldToBoneMap: Object.fromEntries(fieldToBoneMap.entries()),
        warnings
    };
}

function parseAnimationJava(rawText, fileName) {
    const warnings = [];
    const packageName = parsePackageName(rawText);
    const classMatch = rawText.match(/\bpublic\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
    if (!classMatch) {
        throw new Error(`Could not find a public animation class in ${fileName}.`);
    }

    const className = classMatch[1];
    const animationRegex = /\bpublic\s+static\s+final\s+AnimationDefinition\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*AnimationDefinition\.Builder\.withLength\s*\(/g;
    const animations = [];
    let match;

    while ((match = animationRegex.exec(rawText)) !== null) {
        const constantName = match[1];
        const lengthBlock = extractBalanced(rawText, animationRegex.lastIndex - 1);
        const lengthSeconds = parseJavaNumber(lengthBlock.content, `${constantName}.length`);
        const builderTail = rawText.slice(lengthBlock.endIndex + 1);
        const buildMatch = builderTail.match(/([\s\S]*?)\.build\(\)\s*;/);

        if (!buildMatch) {
            throw new Error(`Could not find .build() for animation '${constantName}'.`);
        }

        const chain = buildMatch[1];
        const looping = /\.looping\s*\(\s*\)/.test(chain);
        const channels = parseAddAnimations(chain, warnings, constantName);
        const boneTracks = groupChannelsByBone(channels);

        animations.push({
            constantName,
            name: constantName,
            lengthSeconds,
            looping,
            boneTracks
        });

        animationRegex.lastIndex = lengthBlock.endIndex + buildMatch.index + buildMatch[0].length + 1;
    }

    if (animations.length === 0) {
        throw new Error(`No AnimationDefinition constants were found in ${fileName}.`);
    }

    return {
        sourceName: fileName,
        packageName,
        className,
        animations,
        warnings
    };
}

function parseAddAnimations(chain, warnings, animationName) {
    const channels = [];
    let searchIndex = 0;

    while (true) {
        const addAnimationIndex = chain.indexOf(".addAnimation(", searchIndex);
        if (addAnimationIndex === -1) {
            break;
        }

        const addAnimationBlock = extractBalanced(chain, addAnimationIndex + ".addAnimation".length);
        const args = splitTopLevel(addAnimationBlock.content);
        if (args.length < 2) {
            throw new Error(`Could not parse .addAnimation(...) in '${animationName}'.`);
        }

        const boneName = parseJavaString(args[0].trim(), `${animationName}.bone`);
        const channel = parseAnimationChannel(args.slice(1).join(","), warnings, animationName, boneName);
        channels.push({
            boneName,
            target: channel.target,
            keyframes: channel.keyframes
        });

        searchIndex = addAnimationBlock.endIndex + 1;
    }

    return channels;
}

function parseAnimationChannel(channelExpression, warnings, animationName, boneName) {
    const constructorIndex = channelExpression.indexOf("new AnimationChannel");
    if (constructorIndex === -1) {
        throw new Error(`Unsupported AnimationChannel expression for '${animationName}' on bone '${boneName}'.`);
    }

    const openParenIndex = channelExpression.indexOf("(", constructorIndex);
    const block = extractBalanced(channelExpression, openParenIndex);
    const parts = splitTopLevel(block.content);
    if (parts.length < 2) {
        throw new Error(`AnimationChannel for '${animationName}' on bone '${boneName}' is missing keyframes.`);
    }

    const target = parseAnimationTarget(parts[0].trim(), warnings, `${animationName}.${boneName}`);
    const keyframes = parts.slice(1).map((part, keyframeIndex) =>
        parseKeyframeExpression(part.trim(), warnings, `${animationName}.${boneName}.keyframe${keyframeIndex}`)
    );

    return {target, keyframes};
}

function parseKeyframeExpression(expression, warnings, path) {
    const constructorIndex = expression.indexOf("new Keyframe");
    if (constructorIndex === -1) {
        throw new Error(`Unsupported keyframe expression at ${path}.`);
    }

    const openParenIndex = expression.indexOf("(", constructorIndex);
    const block = extractBalanced(expression, openParenIndex);
    const parts = splitTopLevel(block.content);
    if (parts.length < 3) {
        throw new Error(`Keyframe at ${path} is missing required values.`);
    }

    const timeSeconds = parseJavaNumber(parts[0].trim(), `${path}.time`);
    const vector = parseVectorFactory(parts[1].trim(), `${path}.vector`);
    const interpolationMode = parseInterpolation(parts[2].trim(), warnings, `${path}.interpolation`);

    return {
        timeSeconds,
        value: vector.value,
        vectorFactory: vector.factory,
        interpolationMode
    };
}

function parseVectorFactory(expression, path) {
    const match = expression.match(/KeyframeAnimations\.([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (!match) {
        throw new Error(`Unsupported keyframe vector factory at ${path}.`);
    }

    const factory = match[1];
    const openParenIndex = expression.indexOf("(", match.index);
    const block = extractBalanced(expression, openParenIndex);
    const vectorParts = splitTopLevel(block.content);
    if (vectorParts.length < 3) {
        throw new Error(`Vector factory at ${path} does not contain three components.`);
    }

    return {
        factory,
        value: {
            x: parseJavaNumber(vectorParts[0].trim(), `${path}.x`),
            y: parseJavaNumber(vectorParts[1].trim(), `${path}.y`),
            z: parseJavaNumber(vectorParts[2].trim(), `${path}.z`)
        }
    };
}

function groupChannelsByBone(channels) {
    const boneMap = new Map();

    channels.forEach((channel) => {
        if (!boneMap.has(channel.boneName)) {
            boneMap.set(channel.boneName, {
                boneName: channel.boneName,
                channels: []
            });
        }
        boneMap.get(channel.boneName).channels.push({
            target: channel.target,
            keyframes: channel.keyframes
        });
    });

    return Array.from(boneMap.values());
}

function buildCrossValidationWarnings(modelDefinition, animationLibrary, requestedPackageName) {
    const warnings = [];
    const knownBones = new Set(Object.keys(modelDefinition.boneToFieldMap));

    animationLibrary.animations.forEach((animation) => {
        animation.boneTracks.forEach((boneTrack) => {
            if (!knownBones.has(boneTrack.boneName)) {
                warnings.push(`Animation '${animation.name}' references bone '${boneTrack.boneName}', but that bone was not found in model '${modelDefinition.className}'.`);
            }
        });
    });

    if (!modelDefinition.packageName && requestedPackageName) {
        warnings.push("The uploaded model Java does not declare a package. The generated helper is safest in the default package too, so the package line will be omitted.");
    }

    if (animationLibrary.animations.some((animation) =>
        animation.boneTracks.some((boneTrack) => boneTrack.channels.some((channel) => channel.target === "SCALE"))
    )) {
        warnings.push("Scale keyframes are routed through BoneScaleConsumer because ModelPart in 1.18.1 does not expose native per-bone scale fields.");
    }

    const locomotionAnimations = animationLibrary.animations.filter(isLocomotionAnimation);
    locomotionAnimations.forEach((animation) => {
        warnings.push(`Animation '${animation.name}' looks like locomotion. Prefer the generated movement-aware APIs with limbSwing and limbSwingAmount so it follows actual movement instead of looping on ageInTicks`);
    });

    return warnings;
}

function generateAnimationHelper(modelDefinition, animationLibrary, warnings, options) {
    const effectivePackageName = modelDefinition.packageName
        ? (options.packageName || modelDefinition.packageName)
        : "";
    const helperClassName = sanitizeClassName(options.helperClassName);
    const defaultAnimation = animationLibrary.animations[0];
    const modelTypeName = modelDefinition.className;
    const locomotionAnimationNames = new Set(animationLibrary.animations.filter(isLocomotionAnimation).map((animation) => animation.name));
    const hasLocomotionAnimations = locomotionAnimationNames.size > 0;

    const lines = [];
    if (effectivePackageName) {
        lines.push(`package ${effectivePackageName};`);
        lines.push("");
    }

    if (modelDefinition.packageName && effectivePackageName && modelDefinition.packageName !== effectivePackageName) {
        lines.push(`import ${modelDefinition.packageName}.${modelTypeName};`);
    }

    lines.push("import net.minecraft.client.model.geom.ModelPart;");
    lines.push("");
    lines.push("import java.lang.reflect.Field;");
    lines.push("import java.util.Collections;");
    lines.push("import java.util.IdentityHashMap;");
    lines.push("import java.util.LinkedHashMap;");
    lines.push("import java.util.Map;");
    lines.push("import java.util.Set;");
    lines.push("");
    lines.push("/**");
    lines.push(" * Generated by the browser-based 1.18.1 animation helper generator.");
    lines.push(` * Model source: ${escapeJavaDoc(modelDefinition.sourceName)}.`);
    lines.push(` * Animation source: ${escapeJavaDoc(animationLibrary.sourceName)}.`);
    if (warnings.length > 0) {
        lines.push(` * Warnings at generation time: ${escapeJavaDoc(warnings.join(" | "))}.`);
    }
    lines.push(" *");
    lines.push(" * Call these APIs from setupAnim:");
    lines.push(` * ${helperClassName}.setupAnimations(this, limbSwing, limbSwingAmount, ageInTicks);`);
    if (defaultAnimation) {
        if (locomotionAnimationNames.has(defaultAnimation.name)) {
            lines.push(` * ${helperClassName}.setupMovement${toClassName(defaultAnimation.name)}(this, limbSwing, limbSwingAmount);`);
        } else {
            lines.push(` * ${helperClassName}.setup${toClassName(defaultAnimation.name)}(this, ageInTicks);`);
        }
    }
    lines.push(" */");
    lines.push(`public final class ${helperClassName} {`);
    lines.push("");

    animationLibrary.animations.forEach((animation) => {
        lines.push(`    public static final String ${toConstantName(animation.name)} = "${escapeJavaString(animation.name)}";`);
        lines.push(`    public static final float ${toConstantName(animation.name)}_LENGTH = ${floatLiteral(animation.lengthSeconds)};`);
    });
    if (hasLocomotionAnimations) {
        lines.push("    private static final float LIMB_SWING_TO_CYCLE = 0.6662F / ((float) (Math.PI * 2.0));");
        lines.push("    private static final float MOVEMENT_EPSILON = 0.01F;");
    }
    lines.push("");
    lines.push(`    private static final Map<String, String> BONE_TO_FIELD = createBoneToFieldMap();`);
    lines.push(`    private static final Map<String, Field> MODEL_FIELDS = createModelFieldCache();`);
    lines.push(`    private static final Map<Object, Map<String, BonePose>> BASE_POSES = Collections.synchronizedMap(new IdentityHashMap<>());`);
    lines.push(`    private static final Set<String> ANIMATION_NAMES = Set.of(${animationLibrary.animations.map((animation) => toConstantName(animation.name)).join(", ")});`);
    lines.push("");
    lines.push(`    private ${helperClassName}() {`);
    lines.push("    }");
    lines.push("");
    lines.push("    public static Set<String> animationNames() {");
    lines.push("        return ANIMATION_NAMES;");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void captureBasePose(${modelTypeName} model) {`);
    lines.push("        BASE_POSES.computeIfAbsent(model, ignored -> snapshot(model));");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void forgetBasePose(${modelTypeName} model) {`);
    lines.push("        BASE_POSES.remove(model);");
    lines.push("    }");
    lines.push("");
    lines.push("    public static void clearPoseCache() {");
    lines.push("        BASE_POSES.clear();");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void resetPose(${modelTypeName} model) {`);
    lines.push("        Map<String, BonePose> poses = BASE_POSES.computeIfAbsent(model, ignored -> snapshot(model));");
    lines.push("        for (Map.Entry<String, BonePose> entry : poses.entrySet()) {");
    lines.push("            ModelPart part = part(model, entry.getKey());");
    lines.push("            if (part != null) {");
    lines.push("                entry.getValue().apply(part);");
    lines.push("            }");
    lines.push("        }");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void setupAnimations(${modelTypeName} model, float limbSwing, float limbSwingAmount, float ageInTicks) {`);
    lines.push("        setupAnimations(model, limbSwing, limbSwingAmount, ageInTicks, null);");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void setupAnimations(${modelTypeName} model, float limbSwing, float limbSwingAmount, float ageInTicks, String... animationNames) {`);
    lines.push("        setupAnimations(model, limbSwing, limbSwingAmount, ageInTicks, null, animationNames);");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void setupAnimations(${modelTypeName} model, float limbSwing, float limbSwingAmount, float ageInTicks, BoneScaleConsumer scaleConsumer, String... animationNames) {`);
    lines.push("        resetPose(model);");
    lines.push("        if (animationNames == null || animationNames.length == 0) {");
    if (defaultAnimation) {
        lines.push("            applyDefaultAnimation(model, limbSwing, limbSwingAmount, ageInTicks, scaleConsumer);");
    }
    lines.push("            return;");
    lines.push("        }");
    lines.push("        for (String animationName : animationNames) {");
    lines.push("            applyAnimation(model, animationName, limbSwing, limbSwingAmount, ageInTicks, scaleConsumer);");
    lines.push("        }");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void setupAnimations(${modelTypeName} model, float ageInTicks) {`);
    lines.push("        setupAnimations(model, 0.0F, 0.0F, ageInTicks);");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void setupAnimations(${modelTypeName} model, float ageInTicks, String... animationNames) {`);
    lines.push("        setupAnimations(model, 0.0F, 0.0F, ageInTicks, animationNames);");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void setupAnimations(${modelTypeName} model, float ageInTicks, BoneScaleConsumer scaleConsumer, String... animationNames) {`);
    lines.push("        setupAnimations(model, 0.0F, 0.0F, ageInTicks, scaleConsumer, animationNames);");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void applyAnimation(${modelTypeName} model, String animationName, float limbSwing, float limbSwingAmount, float ageInTicks) {`);
    lines.push("        applyAnimation(model, animationName, limbSwing, limbSwingAmount, ageInTicks, null);");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void applyAnimation(${modelTypeName} model, String animationName, float limbSwing, float limbSwingAmount, float ageInTicks, BoneScaleConsumer scaleConsumer) {`);
    lines.push("        if (animationName == null || animationName.isBlank()) {");
    lines.push("            return;");
    lines.push("        }");
    lines.push("        switch (animationName) {");
    animationLibrary.animations.forEach((animation) => {
        const methodSuffix = toClassName(animation.name);
        if (locomotionAnimationNames.has(animation.name)) {
            lines.push(`            case ${toConstantName(animation.name)} -> applyMovement${methodSuffix}(model, limbSwing, limbSwingAmount, scaleConsumer);`);
        } else {
            lines.push(`            case ${toConstantName(animation.name)} -> apply${methodSuffix}(model, ageInTicks, scaleConsumer);`);
        }
    });
    lines.push('            default -> throw new IllegalArgumentException("Unknown animation: " + animationName);');
    lines.push("        }");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void applyAnimation(${modelTypeName} model, String animationName, float ageInTicks) {`);
    lines.push("        applyAnimation(model, animationName, 0.0F, 0.0F, ageInTicks, null);");
    lines.push("    }");
    lines.push("");
    lines.push(`    public static void applyAnimation(${modelTypeName} model, String animationName, float ageInTicks, BoneScaleConsumer scaleConsumer) {`);
    lines.push("        applyAnimation(model, animationName, 0.0F, 0.0F, ageInTicks, scaleConsumer);");
    lines.push("    }");
    lines.push("");
    if (defaultAnimation) {
        lines.push(`    private static void applyDefaultAnimation(${modelTypeName} model, float limbSwing, float limbSwingAmount, float ageInTicks, BoneScaleConsumer scaleConsumer) {`);
        if (locomotionAnimationNames.has(defaultAnimation.name)) {
            lines.push(`        applyMovement${toClassName(defaultAnimation.name)}(model, limbSwing, limbSwingAmount, scaleConsumer);`);
        } else {
            lines.push(`        apply${toClassName(defaultAnimation.name)}(model, ageInTicks, scaleConsumer);`);
        }
        lines.push("    }");
        lines.push("");
    }
    lines.push("");
    lines.push("    public static float animationLength(String animationName) {");
    lines.push("        if (animationName == null || animationName.isBlank()) {");
    lines.push("            return 0.0F;");
    lines.push("        }");
    lines.push("        return switch (animationName) {");
    animationLibrary.animations.forEach((animation) => {
        lines.push(`            case ${toConstantName(animation.name)} -> ${toConstantName(animation.name)}_LENGTH;`);
    });
    lines.push("            default -> 0.0F;");
    lines.push("        };");
    lines.push("    }");
    lines.push("");

    animationLibrary.animations.forEach((animation) => {
        const methodSuffix = toClassName(animation.name);
        const isLocomotion = locomotionAnimationNames.has(animation.name);
        lines.push(`    public static void setup${methodSuffix}(${modelTypeName} model, float ageInTicks) {`);
        lines.push(`        animate${methodSuffix}(model, ageInTicks);`);
        lines.push("    }");
        lines.push("");
        lines.push(`    public static void setup${methodSuffix}(${modelTypeName} model, float ageInTicks, BoneScaleConsumer scaleConsumer) {`);
        lines.push(`        animate${methodSuffix}(model, ageInTicks, scaleConsumer);`);
        lines.push("    }");
        lines.push("");
        lines.push(`    public static void animate${methodSuffix}(${modelTypeName} model, float ageInTicks) {`);
        lines.push(`        animate${methodSuffix}(model, ageInTicks, null);`);
        lines.push("    }");
        lines.push("");
        lines.push(`    public static void animate${methodSuffix}(${modelTypeName} model, float ageInTicks, BoneScaleConsumer scaleConsumer) {`);
        lines.push("        resetPose(model);");
        lines.push(`        apply${methodSuffix}(model, ageInTicks, scaleConsumer);`);
        lines.push("    }");
        lines.push("");
        lines.push(`    private static void apply${methodSuffix}(${modelTypeName} model, float ageInTicks, BoneScaleConsumer scaleConsumer) {`);
        lines.push(`        float timeSeconds = normalizeTime(ageInTicks / 20.0F, ${floatLiteral(animation.lengthSeconds)}, ${animation.looping});`);
        animation.boneTracks.forEach((boneTrack) => {
            boneTrack.channels.forEach((channel) => {
                lines.push(renderChannelApplication(channel, boneTrack.boneName, "model", "timeSeconds", "scaleConsumer"));
            });
        });
        lines.push("    }");
        lines.push("");

        if (isLocomotion) {
            lines.push(`    public static void setupMovement${methodSuffix}(${modelTypeName} model, float limbSwing, float limbSwingAmount) {`);
            lines.push(`        animateMovement${methodSuffix}(model, limbSwing, limbSwingAmount);`);
            lines.push("    }");
            lines.push("");
            lines.push(`    public static void setupMovement${methodSuffix}(${modelTypeName} model, float limbSwing, float limbSwingAmount, BoneScaleConsumer scaleConsumer) {`);
            lines.push(`        animateMovement${methodSuffix}(model, limbSwing, limbSwingAmount, scaleConsumer);`);
            lines.push("    }");
            lines.push("");
            lines.push(`    public static void animateMovement${methodSuffix}(${modelTypeName} model, float limbSwing, float limbSwingAmount) {`);
            lines.push(`        animateMovement${methodSuffix}(model, limbSwing, limbSwingAmount, null);`);
            lines.push("    }");
            lines.push("");
            lines.push(`    public static void animateMovement${methodSuffix}(${modelTypeName} model, float limbSwing, float limbSwingAmount, BoneScaleConsumer scaleConsumer) {`);
            lines.push("        resetPose(model);");
            lines.push(`        applyMovement${methodSuffix}(model, limbSwing, limbSwingAmount, scaleConsumer);`);
            lines.push("    }");
            lines.push("");
            lines.push(`    private static void applyMovement${methodSuffix}(${modelTypeName} model, float limbSwing, float limbSwingAmount, BoneScaleConsumer scaleConsumer) {`);
            lines.push("        float movementAmount = clamp(limbSwingAmount, 0.0F, 1.0F);");
            lines.push("        if (movementAmount <= MOVEMENT_EPSILON) {");
            lines.push("            return;");
            lines.push("        }");
            lines.push(`        float timeSeconds = normalizeTime(limbSwing * LIMB_SWING_TO_CYCLE * ${toConstantName(animation.name)}_LENGTH, ${toConstantName(animation.name)}_LENGTH, ${animation.looping});`);
            animation.boneTracks.forEach((boneTrack) => {
                boneTrack.channels.forEach((channel) => {
                    lines.push(renderChannelApplication(channel, boneTrack.boneName, "model", "timeSeconds", "scaleConsumer", {amountVariableName: "movementAmount"}));
                });
            });
            lines.push("    }");
            lines.push("");
        }
    });

    lines.push("    private static Map<String, BonePose> snapshot(" + modelTypeName + " model) {");
    lines.push("        Map<String, BonePose> poses = new LinkedHashMap<>();");
    lines.push("        for (String boneName : BONE_TO_FIELD.keySet()) {");
    lines.push("            ModelPart part = part(model, boneName);");
    lines.push("            if (part != null) {");
    lines.push("                poses.put(boneName, BonePose.capture(part));");
    lines.push("            }");
    lines.push("        }");
    lines.push("        return poses;");
    lines.push("    }");
    lines.push("");
    lines.push("    private static Map<String, String> createBoneToFieldMap() {");
    lines.push("        Map<String, String> mapping = new LinkedHashMap<>();");
    Object.entries(modelDefinition.boneToFieldMap).forEach(([boneName, fieldName]) => {
        lines.push(`        mapping.put("${escapeJavaString(boneName)}", "${escapeJavaString(fieldName)}");`);
    });
    lines.push("        return mapping;");
    lines.push("    }");
    lines.push("");
    lines.push("    private static Map<String, Field> createModelFieldCache() {");
    lines.push("        Map<String, Field> fields = new LinkedHashMap<>();");
    lines.push("        try {");
    modelDefinition.fields.forEach((fieldName) => {
        lines.push(`            Field ${fieldName}Field = ${modelTypeName}.class.getDeclaredField("${escapeJavaString(fieldName)}");`);
        lines.push(`            ${fieldName}Field.setAccessible(true);`);
        lines.push(`            fields.put("${escapeJavaString(fieldName)}", ${fieldName}Field);`);
    });
    lines.push("        } catch (ReflectiveOperationException exception) {");
    lines.push('            throw new IllegalStateException("Failed to prepare reflected ModelPart access for the model.", exception);');
    lines.push("        }");
    lines.push("        return fields;");
    lines.push("    }");
    lines.push("");
    lines.push(`    private static ModelPart part(${modelTypeName} model, String boneName) {`);
    lines.push("        String fieldName = BONE_TO_FIELD.get(boneName);");
    lines.push("        if (fieldName == null) {");
    lines.push("            return null;");
    lines.push("        }");
    lines.push("        Field field = MODEL_FIELDS.get(fieldName);");
    lines.push("        if (field == null) {");
    lines.push("            return null;");
    lines.push("        }");
    lines.push("        try {");
    lines.push("            return (ModelPart) field.get(model);");
    lines.push("        } catch (IllegalAccessException exception) {");
    lines.push('            throw new IllegalStateException("Unable to access ModelPart field: " + fieldName, exception);');
    lines.push("        }");
    lines.push("    }");
    lines.push("");
    lines.push(`    private static void applyRotation(${modelTypeName} model, String boneName, float timeSeconds, KeyframeData... keyframes) {`);
    lines.push("        applyRotation(model, boneName, timeSeconds, 1.0F, keyframes);");
    lines.push("    }");
    lines.push("");
    lines.push(`    private static void applyRotation(${modelTypeName} model, String boneName, float timeSeconds, float amount, KeyframeData... keyframes) {`);
    lines.push("        ModelPart part = part(model, boneName);");
    lines.push("        if (part == null || amount == 0.0F) {");
    lines.push("            return;");
    lines.push("        }");
    lines.push("        Vec3 value = sample(timeSeconds, keyframes);");
    lines.push("        part.xRot += toRadians(value.x * amount);");
    lines.push("        part.yRot += toRadians(value.y * amount);");
    lines.push("        part.zRot += toRadians(value.z * amount);");
    lines.push("    }");
    lines.push("");
    lines.push(`    private static void applyPosition(${modelTypeName} model, String boneName, float timeSeconds, KeyframeData... keyframes) {`);
    lines.push("        applyPosition(model, boneName, timeSeconds, 1.0F, keyframes);");
    lines.push("    }");
    lines.push("");
    lines.push(`    private static void applyPosition(${modelTypeName} model, String boneName, float timeSeconds, float amount, KeyframeData... keyframes) {`);
    lines.push("        ModelPart part = part(model, boneName);");
    lines.push("        if (part == null || amount == 0.0F) {");
    lines.push("            return;");
    lines.push("        }");
    lines.push("        Vec3 value = sample(timeSeconds, keyframes);");
    lines.push("        part.x += value.x * amount;");
    lines.push("        part.y += value.y * amount;");
    lines.push("        part.z += value.z * amount;");
    lines.push("    }");
    lines.push("");
    lines.push("    private static void applyScale(String boneName, float timeSeconds, BoneScaleConsumer scaleConsumer, KeyframeData... keyframes) {");
    lines.push("        if (scaleConsumer == null) {");
    lines.push("            return;");
    lines.push("        }");
    lines.push("        Vec3 value = sample(timeSeconds, keyframes);");
    lines.push("        scaleConsumer.applyScale(boneName, value.x, value.y, value.z);");
    lines.push("    }");
    lines.push("");
    lines.push("    private static float normalizeTime(float timeSeconds, float lengthSeconds, boolean looping) {");
    lines.push("        if (lengthSeconds <= 0.0F) {");
    lines.push("            return 0.0F;");
    lines.push("        }");
    lines.push("        if (looping) {");
    lines.push("            float wrapped = timeSeconds % lengthSeconds;");
    lines.push("            return wrapped < 0.0F ? wrapped + lengthSeconds : wrapped;");
    lines.push("        }");
    lines.push("        return clamp(timeSeconds, 0.0F, lengthSeconds);");
    lines.push("    }");
    lines.push("");
    lines.push("    private static Vec3 sample(float timeSeconds, KeyframeData... keyframes) {");
    lines.push("        if (keyframes == null || keyframes.length == 0) {");
    lines.push("            return Vec3.ZERO;");
    lines.push("        }");
    lines.push("        if (keyframes.length == 1 || timeSeconds <= keyframes[0].timeSeconds) {");
    lines.push("            return keyframes[0].value;");
    lines.push("        }");
    lines.push("        for (int index = 0; index < keyframes.length - 1; index++) {");
    lines.push("            KeyframeData start = keyframes[index];");
    lines.push("            KeyframeData end = keyframes[index + 1];");
    lines.push("            if (timeSeconds <= end.timeSeconds) {");
    lines.push("                if (end.timeSeconds <= start.timeSeconds) {");
    lines.push("                    return end.value;");
    lines.push("                }");
    lines.push("                if (end.interpolation == Interpolation.STEP) {");
    lines.push("                    return start.value;");
    lines.push("                }");
    lines.push("                float alpha = (timeSeconds - start.timeSeconds) / (end.timeSeconds - start.timeSeconds);");
    lines.push("                return Vec3.lerp(start.value, end.value, alpha);");
    lines.push("            }");
    lines.push("        }");
    lines.push("        return keyframes[keyframes.length - 1].value;");
    lines.push("    }");
    lines.push("");
    lines.push("    private static KeyframeData keyframe(float timeSeconds, float x, float y, float z, Interpolation interpolation) {");
    lines.push("        return new KeyframeData(timeSeconds, new Vec3(x, y, z), interpolation);");
    lines.push("    }");
    lines.push("");
    lines.push("    private static float clamp(float value, float min, float max) {");
    lines.push("        return Math.max(min, Math.min(max, value));");
    lines.push("    }");
    lines.push("");
    lines.push("    private static float toRadians(float degrees) {");
    lines.push("        return (float) Math.toRadians(degrees);");
    lines.push("    }");
    lines.push("");
    lines.push("    public interface BoneScaleConsumer {");
    lines.push("        void applyScale(String boneName, float xScale, float yScale, float zScale);");
    lines.push("    }");
    lines.push("");
    lines.push("    private enum Interpolation {");
    lines.push("        LINEAR,");
    lines.push("        STEP");
    lines.push("    }");
    lines.push("");
    lines.push("    private static final class KeyframeData {");
    lines.push("        private final float timeSeconds;");
    lines.push("        private final Vec3 value;");
    lines.push("        private final Interpolation interpolation;");
    lines.push("");
    lines.push("        private KeyframeData(float timeSeconds, Vec3 value, Interpolation interpolation) {");
    lines.push("            this.timeSeconds = timeSeconds;");
    lines.push("            this.value = value;");
    lines.push("            this.interpolation = interpolation;");
    lines.push("        }");
    lines.push("    }");
    lines.push("");
    lines.push("    private static final class Vec3 {");
    lines.push("        private static final Vec3 ZERO = new Vec3(0.0F, 0.0F, 0.0F);");
    lines.push("        private final float x;");
    lines.push("        private final float y;");
    lines.push("        private final float z;");
    lines.push("");
    lines.push("        private Vec3(float x, float y, float z) {");
    lines.push("            this.x = x;");
    lines.push("            this.y = y;");
    lines.push("            this.z = z;");
    lines.push("        }");
    lines.push("");
    lines.push("        private static Vec3 lerp(Vec3 start, Vec3 end, float alpha) {");
    lines.push("            float clamped = clamp(alpha, 0.0F, 1.0F);");
    lines.push("            return new Vec3(");
    lines.push("                    start.x + ((end.x - start.x) * clamped),");
    lines.push("                    start.y + ((end.y - start.y) * clamped),");
    lines.push("                    start.z + ((end.z - start.z) * clamped)");
    lines.push("            );");
    lines.push("        }");
    lines.push("    }");
    lines.push("");
    lines.push("    private static final class BonePose {");
    lines.push("        private final float x;");
    lines.push("        private final float y;");
    lines.push("        private final float z;");
    lines.push("        private final float xRot;");
    lines.push("        private final float yRot;");
    lines.push("        private final float zRot;");
    lines.push("");
    lines.push("        private BonePose(float x, float y, float z, float xRot, float yRot, float zRot) {");
    lines.push("            this.x = x;");
    lines.push("            this.y = y;");
    lines.push("            this.z = z;");
    lines.push("            this.xRot = xRot;");
    lines.push("            this.yRot = yRot;");
    lines.push("            this.zRot = zRot;");
    lines.push("        }");
    lines.push("");
    lines.push("        private static BonePose capture(ModelPart part) {");
    lines.push("            return new BonePose(part.x, part.y, part.z, part.xRot, part.yRot, part.zRot);");
    lines.push("        }");
    lines.push("");
    lines.push("        private void apply(ModelPart part) {");
    lines.push("            part.x = x;");
    lines.push("            part.y = y;");
    lines.push("            part.z = z;");
    lines.push("            part.xRot = xRot;");
    lines.push("            part.yRot = yRot;");
    lines.push("            part.zRot = zRot;");
    lines.push("        }");
    lines.push("    }");
    lines.push("}");
    return lines.join("\n");
}

function renderChannelApplication(channel, boneName, modelVariableName, timeVariableName, scaleConsumerName, options = {}) {
    const methodName = channel.target === "POSITION"
        ? "applyPosition"
        : channel.target === "SCALE"
            ? "applyScale"
            : "applyRotation";
    const amountVariableName = options.amountVariableName || "";
    const keyframes = channel.keyframes.map((keyframeDefinition) =>
        `keyframe(${floatLiteral(keyframeDefinition.timeSeconds)}, ${floatLiteral(keyframeDefinition.value.x)}, ${floatLiteral(keyframeDefinition.value.y)}, ${floatLiteral(keyframeDefinition.value.z)}, Interpolation.${keyframeDefinition.interpolationMode})`
    );

    if (channel.target === "SCALE") {
        return `        ${methodName}("${escapeJavaString(boneName)}", ${timeVariableName}, ${scaleConsumerName}, ${keyframes.join(", ")});`;
    }
    if (amountVariableName) {
        return `        ${methodName}(${modelVariableName}, "${escapeJavaString(boneName)}", ${timeVariableName}, ${amountVariableName}, ${keyframes.join(", ")});`;
    }
    return `        ${methodName}(${modelVariableName}, "${escapeJavaString(boneName)}", ${timeVariableName}, ${keyframes.join(", ")});`;
}

function generateUsageSnippet(modelDefinition, animationLibrary, helperClassName) {
    const firstAnimation = animationLibrary.animations[0];
    const firstConstant = firstAnimation ? `${helperClassName}.${toConstantName(firstAnimation.name)}` : `"animation_name"`;
    const firstSetupMethod = firstAnimation
        ? isLocomotionAnimation(firstAnimation)
            ? `${helperClassName}.setupMovement${toClassName(firstAnimation.name)}(this, limbSwing, limbSwingAmount);`
            : `${helperClassName}.setup${toClassName(firstAnimation.name)}(this, ageInTicks);`
        : `${helperClassName}.setupAnimations(this, limbSwing, limbSwingAmount, ageInTicks);`;

    return `@Override
public void setupAnim(Entity entity, float limbSwing, float limbSwingAmount, float ageInTicks, float netHeadYaw, float headPitch) {
    ${helperClassName}.setupAnimations(this, limbSwing, limbSwingAmount, ageInTicks);

    // Or pick one animation explicitly:
    // ${firstSetupMethod}
    // ${helperClassName}.resetPose(this);
    // ${helperClassName}.applyAnimation(this, ${firstConstant}, limbSwing, limbSwingAmount, ageInTicks);
    // ${helperClassName}.setupAnimations(this, limbSwing, limbSwingAmount, ageInTicks, ${firstConstant});
}`;
}

function buildApiNames(animationLibrary) {
    const names = [
        "captureBasePose(model)",
        "resetPose(model)",
        "forgetBasePose(model)",
        "clearPoseCache()",
        "setupAnimations(model, limbSwing, limbSwingAmount, ageInTicks)",
        "setupAnimations(model, limbSwing, limbSwingAmount, ageInTicks, String... animationNames)",
        "applyAnimation(model, animationName, limbSwing, limbSwingAmount, ageInTicks)",
        "setupAnimations(model, ageInTicks)",
        "setupAnimations(model, ageInTicks, String... animationNames)",
        "applyAnimation(model, animationName, ageInTicks)",
        "animationNames()",
        "animationLength(animationName)"
    ];

    animationLibrary.animations.forEach((animation) => {
        const suffix = toClassName(animation.name);
        names.push(`setup${suffix}(model, ageInTicks)`);
        names.push(`animate${suffix}(model, ageInTicks)`);
        if (isLocomotionAnimation(animation)) {
            names.push(`setupMovement${suffix}(model, limbSwing, limbSwingAmount)`);
            names.push(`animateMovement${suffix}(model, limbSwing, limbSwingAmount)`);
        }
    });

    if (animationLibrary.animations.some((animation) =>
        animation.boneTracks.some((boneTrack) => boneTrack.channels.some((channel) => channel.target === "SCALE"))
    )) {
        names.push("BoneScaleConsumer.applyScale(...)");
    }

    return names;
}

function renderModelSummary(modelDefinition) {
    elements.modelList.innerHTML = "";
    if (!modelDefinition) {
        elements.modelSummaryLabel.textContent = "No model loaded";
        return;
    }

    elements.modelSummaryLabel.textContent = `${modelDefinition.className} • ${modelDefinition.fields.length} ModelPart field${modelDefinition.fields.length === 1 ? "" : "s"}`;
    Object.entries(modelDefinition.boneToFieldMap).forEach(([boneName, fieldName]) => {
        const item = document.createElement("li");
        item.textContent = `${boneName} -> ${fieldName}`;
        elements.modelList.appendChild(item);
    });
}

function renderAnimationSummary(animationLibrary) {
    elements.animationList.innerHTML = "";
    if (!animationLibrary) {
        elements.animationSummaryLabel.textContent = "0 animations";
        return;
    }

    elements.animationSummaryLabel.textContent = `${animationLibrary.animations.length} animation${animationLibrary.animations.length === 1 ? "" : "s"}`;
    animationLibrary.animations.forEach((animation) => {
        const item = document.createElement("li");
        item.textContent = `${animation.name} • ${animation.lengthSeconds}s${animation.looping ? " • looping" : ""}`;
        elements.animationList.appendChild(item);
    });
}

function renderApiSummary(apiNames) {
    elements.apiList.innerHTML = "";
    elements.apiSummaryLabel.textContent = apiNames.length === 0 ? "No APIs yet" : `${apiNames.length} APIs`;
    apiNames.forEach((apiName) => {
        const item = document.createElement("li");
        item.textContent = apiName;
        elements.apiList.appendChild(item);
    });
}

function renderWarnings(warnings) {
    elements.warningList.innerHTML = "";
    elements.warningSummaryLabel.textContent = warnings.length === 0
        ? "No warnings"
        : `${warnings.length} warning${warnings.length === 1 ? "" : "s"}`;

    warnings.forEach((warning) => {
        const item = document.createElement("li");
        item.textContent = warning;
        elements.warningList.appendChild(item);
    });
}

function setStatus(message, isError) {
    elements.statusPill.textContent = message;
    elements.statusPill.style.background = isError ? "rgba(213, 107, 61, 0.16)" : "rgba(24, 127, 132, 0.12)";
    elements.statusPill.style.color = isError ? "#9d4120" : "#187f84";
}

function showError(message) {
    elements.errorBanner.textContent = message;
    elements.errorBanner.classList.remove("hidden");
}

function clearError() {
    elements.errorBanner.textContent = "";
    elements.errorBanner.classList.add("hidden");
}

function parsePackageName(rawText) {
    const match = rawText.match(/\bpackage\s+([A-Za-z_][A-Za-z0-9_.]*)\s*;/);
    return match ? match[1] : "";
}

function extractBalanced(text, openParenIndex) {
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let index = openParenIndex; index < text.length; index++) {
        const character = text[index];

        if (inString) {
            if (!escaped && character === '"') {
                inString = false;
            }
            escaped = !escaped && character === "\\";
            continue;
        }

        if (character === '"') {
            inString = true;
            escaped = false;
            continue;
        }

        if (character === "(") {
            depth++;
        } else if (character === ")") {
            depth--;
            if (depth === 0) {
                return {
                    content: text.slice(openParenIndex + 1, index),
                    endIndex: index
                };
            }
        }
    }

    throw new Error("Unbalanced parentheses while parsing Java source.");
}

function splitTopLevel(text) {
    const segments = [];
    let current = "";
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let index = 0; index < text.length; index++) {
        const character = text[index];

        if (inString) {
            current += character;
            if (!escaped && character === '"') {
                inString = false;
            }
            escaped = !escaped && character === "\\";
            continue;
        }

        if (character === '"') {
            inString = true;
            escaped = false;
            current += character;
            continue;
        }

        if (character === "(") {
            depth++;
            current += character;
            continue;
        }

        if (character === ")") {
            depth--;
            current += character;
            continue;
        }

        if (character === "," && depth === 0) {
            segments.push(current.trim());
            current = "";
            continue;
        }

        current += character;
    }

    if (current.trim()) {
        segments.push(current.trim());
    }

    return segments;
}

function parseAnimationTarget(expression, warnings, path) {
    const normalized = expression.split(".").pop();
    switch (normalized) {
        case "ROTATION":
        case "POSITION":
        case "SCALE":
            return normalized;
        default:
            warnings.push(`Unsupported animation target '${normalized}' at ${path}. Falling back to ROTATION.`);
            return "ROTATION";
    }
}

function parseInterpolation(expression, warnings, path) {
    const normalized = expression.split(".").pop();
    switch (normalized) {
        case "LINEAR":
        case "STEP":
            return normalized;
        default:
            warnings.push(`Interpolation '${normalized}' at ${path} is not supported in the generator yet. Falling back to LINEAR.`);
            return "LINEAR";
    }
}

function parseJavaString(expression, path) {
    const trimmed = expression.trim();
    const stringMatch = trimmed.match(/^"([\s\S]*)"$/);
    if (!stringMatch) {
        throw new Error(`Expected a Java string literal at ${path}.`);
    }
    return stringMatch[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}

function parseJavaNumber(expression, path) {
    const sanitized = expression.trim().replace(/[FfDd]$/, "");
    const value = Number.parseFloat(sanitized);
    if (!Number.isFinite(value)) {
        throw new Error(`Expected a numeric literal at ${path}.`);
    }
    return value;
}

function isLocomotionAnimation(animation) {
    if (!animation || !animation.looping) {
        return false;
    }

    const normalized = String(animation.name || "")
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .toLowerCase();
    const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);
    return tokens.some((token) => MOVEMENT_ANIMATION_TOKENS.has(token));
}

function stripJavaExtension(fileName) {
    return fileName.toLowerCase().endsWith(".java") ? fileName.slice(0, -5) : fileName;
}

function toClassName(raw) {
    const words = String(raw).split(/[^A-Za-z0-9]+/).filter(Boolean);
    if (words.length === 0) {
        return "Generated";
    }
    return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
}

function sanitizeClassName(raw) {
    const value = toClassName(raw);
    return /^[0-9]/.test(value) ? `Generated${value}` : value;
}

function toConstantName(raw) {
    const normalized = String(raw)
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/[^A-Za-z0-9]+/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "")
        .toUpperCase();
    return normalized || "ANIMATION";
}

function floatLiteral(value) {
    const numeric = Number(value);
    if (Number.isInteger(numeric)) {
        return `${numeric.toFixed(1)}F`;
    }
    return `${numeric}F`;
}

function escapeJavaString(value) {
    return String(value)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, "\\\"");
}

function escapeJavaDoc(value) {
    return String(value).replace(/\*\//g, "* /");
}

function formatBytes(bytes) {
    if (!Number.isFinite(bytes)) {
        return "";
    }
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
