#include "HeatabixPlayerController.h"

AHeatabixPlayerController::AHeatabixPlayerController()
{
	bShowMouseCursor = true;
	bEnableClickEvents = true;
	bEnableTouchEvents = true;
	bAutoManageActiveCameraTarget = false; // de tafelcamera blijft het beeld
}

void AHeatabixPlayerController::BeginPlay()
{
	Super::BeginPlay();
	FInputModeGameAndUI Mode;
	Mode.SetHideCursorDuringCapture(false);
	SetInputMode(Mode);
}
