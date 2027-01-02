#include "HeatabixTable.h"
#include "Components/StaticMeshComponent.h"
#include "Components/TextRenderComponent.h"
#include "Components/PointLightComponent.h"
#include "Camera/CameraComponent.h"
#include "Engine/StaticMesh.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/ConstructorHelpers.h"
#include "Math/RotationMatrix.h"

static UStaticMeshComponent* MakeMesh(AActor* Owner, USceneComponent* Parent, const TCHAR* Name, UStaticMesh* Mesh, const FVector& Loc, const FVector& Scale)
{
	UStaticMeshComponent* M = Owner->CreateDefaultSubobject<UStaticMeshComponent>(Name);
	M->SetupAttachment(Parent);
	M->SetStaticMesh(Mesh);
	M->SetRelativeLocation(Loc);
	M->SetRelativeScale3D(Scale);
	M->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	return M;
}

static UTextRenderComponent* MakeText(AActor* Owner, USceneComponent* Parent, const TCHAR* Name, const FVector& Loc, float Size)
{
	UTextRenderComponent* T = Owner->CreateDefaultSubobject<UTextRenderComponent>(Name);
	T->SetupAttachment(Parent);
	T->SetRelativeLocation(Loc);
	T->SetWorldSize(Size);
	T->SetHorizontalAlignment(EHTA_Center);
	T->SetVerticalAlignment(EVRTA_TextCenter);
	return T;
}

AHeatabixTable::AHeatabixTable()
{
	PrimaryActorTick.bCanEverTick = false;
	static ConstructorHelpers::FObjectFinder<UStaticMesh> CubeF(TEXT("/Engine/BasicShapes/Cube.Cube"));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> CylF(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
	static ConstructorHelpers::FObjectFinder<UMaterialInterface> MatF(TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
	CubeMesh = CubeF.Object; CylMesh = CylF.Object; BaseMat = MatF.Object;

	Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	RootComponent = Root;
	// tafel: rond vilt met gouden rand (cilinder = 100 x 100 x 100 bij schaal 1)
	Rim = MakeMesh(this, Root, TEXT("Rim"), CylMesh, FVector(0, 0, -12), FVector(13.0f, 13.0f, 0.22f));
	Felt = MakeMesh(this, Root, TEXT("Felt"), CylMesh, FVector(0, 0, -4), FVector(12.2f, 12.2f, 0.2f));
	// speeldeck (open) en maindeck (dicht)
	PileCard = MakeMesh(this, Root, TEXT("PileCard"), CubeMesh, FVector(0, 70, 8), FVector(1.3f, 0.9f, 0.05f));
	DeckCard = MakeMesh(this, Root, TEXT("DeckCard"), CubeMesh, FVector(0, -90, 14), FVector(1.3f, 0.9f, 0.3f));
	PileText = MakeText(this, Root, TEXT("PileText"), FVector(0, 70, 40), 34.f);
	DeckText = MakeText(this, Root, TEXT("DeckText"), FVector(0, -90, 50), 22.f);
	HeatText = MakeText(this, Root, TEXT("HeatText"), FVector(0, 0, 130), 60.f);
	InfoText = MakeText(this, Root, TEXT("InfoText"), FVector(0, 0, 90), 24.f);
	Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));
	Camera->SetupAttachment(Root);
	Camera->SetRelativeLocation(FVector(-1250.f, 0.f, 1150.f));
	Camera->SetRelativeRotation(FRotator(-42.f, 0.f, 0.f));
	Camera->SetFieldOfView(70.f);
	Light = CreateDefaultSubobject<UPointLightComponent>(TEXT("Light"));
	Light->SetupAttachment(Root);
	Light->SetRelativeLocation(FVector(-200.f, 0.f, 900.f));
	Light->SetIntensityUnits(ELightUnits::Candelas);
	Light->SetIntensity(400.f);
	Light->SetAttenuationRadius(4000.f);
	Light->SetLightColor(FLinearColor(1.f, 0.92f, 0.82f));
}

void AHeatabixTable::Tint(UStaticMeshComponent* M, const FLinearColor& C)
{
	if (!M || !BaseMat) return;
	UMaterialInstanceDynamic* D = Cast<UMaterialInstanceDynamic>(M->GetMaterial(0));
	if (!D) { D = UMaterialInstanceDynamic::Create(BaseMat, this); M->SetMaterial(0, D); }
	D->SetVectorParameterValue(TEXT("Color"), C);
}

void AHeatabixTable::FaceCamera(UTextRenderComponent* T)
{
	if (!T || !Camera) return;
	const FVector Dir = Camera->GetComponentLocation() - T->GetComponentLocation();
	T->SetWorldRotation(FRotationMatrix::MakeFromX(Dir).Rotator());
}

FVector AHeatabixTable::SeatPos(int32 I, int32 N, int32 Me) const
{
	// jij zit vooraan (dichtbij de camera), de rest in een boog rondom
	const int32 Rel = ((I - Me) % N + N) % N;
	const float A = UE_PI + (2.f * UE_PI * Rel) / N; // UE_PI = vooraan (richting camera, -X)
	return FVector(FMath::Cos(A) * 520.f, FMath::Sin(A) * 520.f, 0.f);
}

void AHeatabixTable::EnsureSeats(int32 N)
{
	while (SeatPads.Num() < N)
	{
		UStaticMeshComponent* Pad = NewObject<UStaticMeshComponent>(this);
		Pad->SetStaticMesh(CylMesh); Pad->SetupAttachment(Root); Pad->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		Pad->SetRelativeScale3D(FVector(1.6f, 1.6f, 0.08f)); Pad->RegisterComponent();
		UStaticMeshComponent* Glow = NewObject<UStaticMeshComponent>(this);
		Glow->SetStaticMesh(CylMesh); Glow->SetupAttachment(Root); Glow->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		Glow->SetRelativeScale3D(FVector(1.9f, 1.9f, 0.03f)); Glow->RegisterComponent();
		UTextRenderComponent* T = NewObject<UTextRenderComponent>(this);
		T->SetupAttachment(Root); T->SetWorldSize(30.f); T->SetHorizontalAlignment(EHTA_Center); T->SetVerticalAlignment(EVRTA_TextCenter); T->RegisterComponent();
		SeatPads.Add(Pad); SeatGlow.Add(Glow); SeatTexts.Add(T);
	}
}

void AHeatabixTable::RefreshFrom(const FHeatabixGame& G, int32 Me)
{
	Tint(Rim, FLinearColor(0.55f, 0.38f, 0.08f));
	Tint(Felt, FLinearColor(0.05f, 0.32f, 0.16f));
	Tint(DeckCard, FLinearColor(0.35f, 0.05f, 0.08f));
	const int32 N = G.Players.Num();
	EnsureSeats(N);
	for (int32 i = 0; i < SeatPads.Num(); i++)
	{
		const bool bUsed = i < N;
		SeatPads[i]->SetVisibility(bUsed); SeatGlow[i]->SetVisibility(bUsed); SeatTexts[i]->SetVisibility(bUsed);
		if (!bUsed) continue;
		const FVector P = SeatPos(i, N, Me);
		const bool bTurn = (G.Cur == i && G.Winner < 0) || G.Winner == i;
		SeatPads[i]->SetRelativeLocation(P + FVector(0, 0, 6));
		SeatGlow[i]->SetRelativeLocation(P + FVector(0, 0, 2));
		Tint(SeatPads[i], i == Me ? FLinearColor(0.15f, 0.25f, 0.6f) : FLinearColor(0.2f, 0.12f, 0.25f));
		Tint(SeatGlow[i], bTurn ? FLinearColor(1.f, 0.75f, 0.15f) : FLinearColor(0.05f, 0.05f, 0.05f));
		const FHxPlayer& Pl = G.Players[i];
		FString S = Pl.Name + FString::Printf(TEXT("\n%d cards"), Pl.Hand.Num());
		if (Pl.bKnocked) S += TEXT("\nKNOCKED");
		if (G.Winner == i) S += TEXT("\nWINNER!");
		SeatTexts[i]->SetText(FText::FromString(S));
		SeatTexts[i]->SetTextRenderColor(bTurn ? FColor(255, 209, 102) : FColor::White);
		SeatTexts[i]->SetRelativeLocation(P + FVector(0, 0, 90));
		FaceCamera(SeatTexts[i]);
	}
	const FHxCard* T = G.Top();
	if (T)
	{
		Tint(PileCard, T->IsJoker() ? FLinearColor(0.35f, 0.08f, 0.5f) : FLinearColor(0.95f, 0.93f, 0.88f));
		PileText->SetText(FText::FromString(T->IsJoker() ? FString(TEXT("JOKER")) : FHeatabixGame::RankName(T->Rank) + TEXT("\n") + FHeatabixGame::SuitName(T->Suit)));
		PileText->SetTextRenderColor(T->IsJoker() ? FColor(200, 140, 255) : (T->IsRed() ? FColor(230, 40, 40) : FColor(20, 20, 20)));
	}
	else
	{
		Tint(PileCard, FLinearColor(0.1f, 0.2f, 0.12f));
		PileText->SetText(FText::FromString(TEXT("play deck")));
		PileText->SetTextRenderColor(FColor(200, 200, 200));
	}
	DeckText->SetText(FText::FromString(FString::Printf(TEXT("maindeck\n%d"), G.Deck.Num())));
	DeckText->SetTextRenderColor(FColor::White);
	HeatText->SetText(FText::FromString(G.Heat > 0 ? FString::Printf(TEXT("HEAT %d"), G.Heat) : FString()));
	HeatText->SetTextRenderColor(FColor(255, 110, 40));
	FString Info = G.Dir == 1 ? TEXT("Heatflow >") : TEXT("< HeatBack");
	if (T && !G.bFree && G.CurSuit >= 0 && T->Rank == 11) Info += TEXT("  ·  suit: ") + FHeatabixGame::SuitName(G.CurSuit);
	InfoText->SetText(FText::FromString(Info));
	InfoText->SetTextRenderColor(FColor(180, 220, 255));
	FaceCamera(PileText); FaceCamera(DeckText); FaceCamera(HeatText); FaceCamera(InfoText);
}
