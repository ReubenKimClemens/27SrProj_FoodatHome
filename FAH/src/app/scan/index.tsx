import { CameraView, useCameraPermissions } from "expo-camera";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PillButton from "@/components/PillButton";
import { Colors, Fonts, Shadows } from "@/constants/theme";
import { toDateString } from "@/lib/dates";
import { scanReceipt, type ScanImage } from "@/lib/receiptApi";
import { resetReceiptDraft } from "@/lib/receiptDraft";

// Smaller photos upload faster, and receipts stay readable at this quality
const PHOTO_QUALITY = 0.7;

function Corner({ style }: { style: object }) {
  return <View style={[styles.corner, style]} />;
}

export default function ScanScreen() {
  const cameraRef = useRef<ComponentRef<typeof CameraView>>(null);
  const [permission, requestPermission] = useCameraPermissions();
  // Only one camera preview can run at a time, so turn it off when this screen is hidden
  const [focused, setFocused] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  async function read(image: ScanImage) {
    setReading(true);
    setError("");
    try {
      const { receipt } = await scanReceipt(image);
      resetReceiptDraft(receipt);
      router.push("/scan/scanned-items");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read the receipt.");
    } finally {
      setReading(false);
    }
  }

  async function takePhoto() {
    if (!cameraRef.current || !cameraReady || reading) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: PHOTO_QUALITY, base64: true });
      await read({ uri: photo.uri, base64: photo.base64, mimeType: "image/jpeg" });
    } catch {
      setError("Couldn't take the photo. Try again, or pick one from your photos.");
    }
  }

  async function pickPhoto() {
    setError("");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: PHOTO_QUALITY,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) await read(result.assets[0]);
  }

  function addManually() {
    resetReceiptDraft({ date: toDateString(new Date()) });
    router.push("/scan/scanned-items");
  }

  const canUseCamera = permission?.granted && focused;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topNav}>
        <Pressable onPress={goBack} style={styles.back} accessibilityRole="button" hitSlop={8}>
          <Image source={require("@/assets/icons/scan_back_small.svg")} style={styles.backIcon} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      </View>

      <View style={styles.viewfinder}>
        <View style={styles.cameraBox}>
          {canUseCamera ? (
            <CameraView
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              facing="back"
              onCameraReady={() => setCameraReady(true)}
            />
          ) : permission && !permission.granted ? (
            <View style={styles.permission}>
              <Text style={styles.permissionText}>
                Allow camera access to scan receipts, or pick a photo from your library.
              </Text>
              {permission.canAskAgain ? (
                <PillButton label="Allow camera" onPress={requestPermission} />
              ) : (
                <Text style={styles.permissionText}>Turn on camera access for Food at Home in Settings.</Text>
              )}
            </View>
          ) : null}

          {reading ? (
            <View style={styles.reading}>
              <ActivityIndicator size="large" color={Colors.textOnAction} />
              <Text style={styles.readingText}>Reading your receipt…</Text>
            </View>
          ) : null}
        </View>

        {/* Corner brackets to line the receipt up with */}
        <Corner style={styles.topLeft} />
        <Corner style={styles.topRight} />
        <Corner style={styles.bottomLeft} />
        <Corner style={styles.bottomRight} />
      </View>

      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      <View style={styles.controls}>
        <Pressable
          onPress={pickPhoto}
          disabled={reading}
          style={styles.sideControl}
          accessibilityRole="button"
          accessibilityLabel="Pick a photo from your library"
        >
          <Image source={require("@/assets/icons/scan_gallery.svg")} style={styles.gallery} contentFit="contain" />
        </Pressable>

        <Pressable
          onPress={takePhoto}
          disabled={!canUseCamera || !cameraReady || reading}
          style={({ pressed }) => [pressed && styles.pressed, (!canUseCamera || reading) && styles.disabled]}
          accessibilityRole="button"
          accessibilityLabel="Take a photo of your receipt"
        >
          <Image source={require("@/assets/icons/scan_shutter.svg")} style={styles.shutter} />
        </Pressable>

        <View style={styles.sideControl}>
          <Pressable
            onPress={addManually}
            disabled={reading}
            style={styles.manual}
            accessibilityRole="button"
          >
            <Text style={styles.manualText}>Manual Add</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const CORNER = 40;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgPage,
    paddingHorizontal: 16,
  },
  topNav: {
    paddingVertical: 8,
  },
  back: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 28,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  backIcon: {
    width: 16,
    height: 16,
  },
  backText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  viewfinder: {
    flex: 1,
    alignSelf: "center",
    width: "80%",
    maxWidth: 320,
    marginVertical: 16,
    padding: 12,
  },
  cameraBox: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.bgSubtle,
  },
  corner: {
    position: "absolute",
    width: CORNER,
    height: CORNER,
    borderColor: Colors.textPrimary,
  },
  topLeft: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 },
  topRight: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 },
  permission: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 20,
  },
  permissionText: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textMuted,
    textAlign: "center",
  },
  reading: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.scrim,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  readingText: {
    fontFamily: Fonts.nunitoBold,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.textOnAction,
  },
  error: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.errorText,
    textAlign: "center",
    marginBottom: 8,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 16,
  },
  sideControl: {
    width: 107,
    alignItems: "center",
  },
  gallery: {
    width: 107,
    height: 49,
  },
  shutter: {
    width: 77,
    height: 77,
  },
  manual: {
    width: 107,
    padding: 8,
    borderRadius: 99,
    backgroundColor: Colors.bgPageSecondary,
    boxShadow: Shadows.tabPlus,
    alignItems: "center",
  },
  manualText: {
    fontFamily: Fonts.nunitoMedium,
    fontSize: 14,
    lineHeight: 24,
    color: Colors.brandButton,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  disabled: {
    opacity: 0.5,
  },
});
