# Mini Photoshop

Mini Photoshop is a C++ image editor built with OpenCV and cvui. The original desktop window is titled **TINY PHOTOSHOP**.

[Project overview](https://thomasyang0318.github.io/projects/project.html?id=mini-photoshop) · [Original screenshots](../assets/images/projects/visual/mini-photoshop)

![Original editor and Sobel edge detection](../assets/images/projects/visual/mini-photoshop/sobel-comparison.jpg)

## Original C++ source

| File | Contents |
| --- | --- |
| [HW1.cpp](./HW1.cpp) | Window layout, image loading and reset, aspect ratio controls, and calls to the color and filtering routines. |
| [ImageScaler.cpp](./ImageScaler.cpp) | Bilinear interpolation with pixel-center alignment and clamped image boundaries. |

## Build status

This folder preserves two original source files. A standalone build also needs the project headers `GUI.h`, `ImageScaler.h`, `ImageColorAdjuster.h` and `ImageFilter.h`, along with the GUI, color adjustment and filter implementations. These files are missing from this snapshot. OpenCV and cvui are external dependencies.

## What to look for

- **Resizing** maps the center of each output pixel back to the source image and blends its four neighbors.
- **Pixel Processing** supports repeated contrast adjustments, grayscale conversion and color inversion.
- **Filtering** provides Gaussian smoothing, bilateral smoothing and Sobel edge detection. The main loop exposes spatial and range parameters through the toolbar.

