@echo off
setlocal
title Parcelkaro Development Server (Fast Refresh)

echo ========================================================
echo   PARCELKARO - EXPO DEVELOPMENT CLIENT (LAN + FAST REFRESH)
echo ========================================================
echo.
echo   1. Make sure your laptop and OnePlus 13s are on the SAME Wi-Fi.
echo   2. Open the installed "Parcelkaro" Development Build APK on your phone.
echo   3. Scan the QR code below (or enter the exp+parcelkaro:// URL).
echo   4. UI, TypeScript, and asset edits reload via Fast Refresh - NO APK rebuild!
echo.
echo   Tip: If LAN is blocked by Wi-Fi isolation/firewall, run:
echo        npx expo start --dev-client --tunnel
echo ========================================================
echo.

npx expo start --dev-client --lan

pause
