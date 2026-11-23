#ifndef REPAIR_TYPES_H
#define REPAIR_TYPES_H

#include "Repair.h"


// ==========================================
// PLUMBING REPAIR
// ==========================================

class PlumbingRepair : public Repair
{
public:

    PlumbingRepair(string p, string d, int time);

    void diagnose() override;
    void showTools() override;
    void showSteps() override;
};


// ==========================================
// ELECTRICAL REPAIR
// ==========================================

class ElectricalRepair : public Repair
{
public:

    ElectricalRepair(string p, string d, int time);

    void diagnose() override;
    void showTools() override;
    void showSteps() override;
};


// ==========================================
// FURNITURE REPAIR
// ==========================================

class FurnitureRepair : public Repair
{
public:

    FurnitureRepair(string p, string d, int time);

    void diagnose() override;
    void showTools() override;
    void showSteps() override;
};

#endif