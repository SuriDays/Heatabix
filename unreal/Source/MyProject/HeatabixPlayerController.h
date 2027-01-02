#pragma once

#include "CoreMinimal.h"
#include "GameFramework/PlayerController.h"
#include "HeatabixPlayerController.generated.h"

UCLASS()
class MYPROJECT_API AHeatabixPlayerController : public APlayerController
{
	GENERATED_BODY()
public:
	AHeatabixPlayerController();
	virtual void BeginPlay() override;
};
